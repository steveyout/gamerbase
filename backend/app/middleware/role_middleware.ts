import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

export default class RoleMiddleware {
  async handle(ctx: HttpContext, next: NextFn, allowedRoles: ('user' | 'moderator' | 'admin')[]) {
    const user = ctx.auth.user

    if (!user) {
      return ctx.response.status(401).json({
        error: 'Authentication required',
        code: 'E_UNAUTHORIZED',
      })
    }

    if (!allowedRoles.includes(user.role)) {
      return ctx.response.status(403).json({
        error: 'Insufficient permissions for this resource',
        code: 'E_FORBIDDEN',
      })
    }

    return next()
  }
}
