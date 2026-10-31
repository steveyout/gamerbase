import type { HttpContext } from '@adonisjs/core/http'
import User, { toUsernameSlug, ensureGravatarAvatar } from '#models/user'
import emitter from '@adonisjs/core/services/emitter'
import UserRegistered from '#events/user_registered'
import { signupValidator, loginValidator, hardwareProfileValidator } from '#validators/user'

export default class AuthController {
  public async register({ request, response }: HttpContext) {
    const payload = await request.validateUsing(signupValidator)

    const rawName =
      payload.fullName ||
      `${payload.firstName || ''} ${payload.lastName || ''}`.trim() ||
      payload.email.split('@')[0] ||
      'gamer'

    // Ensure username is URL-friendly without spaces
    const resolvedName = toUsernameSlug(rawName)
    const avatar = ensureGravatarAvatar(payload.avatarUrl, payload.email || resolvedName)

    const user = await User.create({
      fullName: resolvedName,
      email: payload.email,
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

    try {
      const user = await User.verifyCredentials(email, password)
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
