import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import type { Authenticators } from '@adonisjs/auth/types'

/**
 * Auth middleware is used to authenticate HTTP requests, deny
 * access to unauthenticated users, and block banned accounts.
 */
export default class AuthMiddleware {
  async handle(
    ctx: HttpContext,
    next: NextFn,
    options: {
      guards?: (keyof Authenticators)[]
    } = {}
  ) {
    await ctx.auth.authenticateUsing(options.guards)
    const user = ctx.auth.user
    if (user && user.isBanned) {
      return ctx.response.status(403).json({
        error: 'Account Suspended',
        message: `Your account has been suspended: ${user.banReason || 'Violation of GamerBase community terms.'}`,
      })
    }
    return next()
  }
}
