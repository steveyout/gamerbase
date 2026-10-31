import type { HttpContext } from '@adonisjs/core/http'
import User, { toUsernameSlug, ensureGravatarAvatar } from '#models/user'
import emitter from '@adonisjs/core/services/emitter'
import hash from '@adonisjs/core/services/hash'
import UserRegistered from '#events/user_registered'
import { signupValidator, loginValidator, hardwareProfileValidator } from '#validators/user'

export default class AuthController {
  public async register({ request, response }: HttpContext) {
    const payload = await request.validateUsing(signupValidator)

    const normalizedEmail = payload.email.trim().toLowerCase()

    // 1. Strict defense-in-depth: case-insensitive uniqueness check against database
    const existingEmail = await User.query()
      .whereRaw('LOWER(email) = LOWER(?)', [normalizedEmail])
      .first()

    if (existingEmail) {
      return response.status(409).json({
        errors: [{ field: 'email', message: 'The email address has already been taken.' }],
        error: 'An account with this email address already exists.',
      })
    }

    const rawName =
      payload.fullName ||
      `${payload.firstName || ''} ${payload.lastName || ''}`.trim() ||
      normalizedEmail.split('@')[0] ||
      'gamer'

    // 2. Ensure username handle is globally unique across the system
    let resolvedName = toUsernameSlug(rawName)
    const existingName = await User.query()
      .whereRaw('LOWER(full_name) = LOWER(?)', [resolvedName])
      .first()

    if (existingName) {
      resolvedName = `${resolvedName}-${Math.floor(1000 + Math.random() * 9000)}`
    }

    const avatar = ensureGravatarAvatar(payload.avatarUrl, normalizedEmail || resolvedName)

    const user = await User.create({
      fullName: resolvedName,
      email: normalizedEmail,
      password: payload.password,
      avatarUrl: avatar,
      role: 'user',
      karma: 0,
    })

    // Fire UserRegistered Event to trigger asynchronous queue mail dispatch
    await emitter.emit('user:registered', new UserRegistered(user))

    const token = await User.accessTokens.create(user, ['*'], {
      expiresIn: '30 days',
    })

    return response.status(201).json({
      user: {
        id: user.id,
        fullName: user.fullName,
        username: user.username,
        email: user.email,
        role: user.role,
        karma: user.karma,
        avatarUrl: user.gravatar,
        hardwareProfile: user.hardwareProfile,
      },
      token: token.value!.release(),
    })
  }

  public async login({ request, response }: HttpContext) {
    const { email, password } = await request.validateUsing(loginValidator)
    const normalizedEmail = email.trim().toLowerCase()

    try {
      const user = await User.query()
        .whereRaw('LOWER(email) = LOWER(?)', [normalizedEmail])
        .first()

      if (!user) {
        return response.status(401).json({
          error: 'Invalid credentials',
          message: 'The email or password you entered is incorrect.',
        })
      }

      const isValidPassword = await hash.verify(user.password, password)
      if (!isValidPassword) {
        return response.status(401).json({
          error: 'Invalid credentials',
          message: 'The email or password you entered is incorrect.',
        })
      }

      if (user.isBanned) {
        return response.status(403).json({
          error: 'Account Suspended',
          message: user.banReason || 'Your account has been suspended for terms violation.',
        })
      }

      const token = await User.accessTokens.create(user, ['*'], {
        expiresIn: '30 days',
      })

      return response.json({
        user: {
          id: user.id,
          fullName: user.fullName,
          username: user.username,
          email: user.email,
          role: user.role,
          karma: user.karma,
          avatarUrl: user.gravatar,
          hardwareProfile: user.hardwareProfile,
        },
        token: token.value!.release(),
      })
    } catch {
      return response.status(401).json({
        error: 'Invalid credentials',
        message: 'The email or password you entered is incorrect.',
      })
    }
  }

  public async me({ auth, response }: HttpContext) {
    const user = auth.getUserOrFail()

    return response.json({
      user: {
        id: user.id,
        fullName: user.fullName,
        username: user.username,
        email: user.email,
        role: user.role,
        karma: user.karma,
        avatarUrl: user.gravatar,
        hardwareProfile: user.hardwareProfile,
        createdAt: user.createdAt,
      },
    })
  }

  public async updateHardwareProfile({ auth, request, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const { hardwareProfile } = await request.validateUsing(hardwareProfileValidator)

    user.hardwareProfile = hardwareProfile
    await user.save()

    return response.json({
      success: true,
      hardwareProfile: user.hardwareProfile,
    })
  }

  public async logout({ auth, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const token = user.currentAccessToken

    if (token) {
      await User.accessTokens.delete(user, token.identifier)
    }

    return response.json({ success: true, message: 'Logged out successfully' })
  }
}
