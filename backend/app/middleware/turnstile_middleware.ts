import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import { TurnstileService } from '#services/turnstile_service'

export default class TurnstileMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    // Allow authenticated users or standard frontend bypass token when Turnstile widget is not mounted
    const isAuthenticated = await ctx.auth.check().catch(() => false)
    if (isAuthenticated) {
      return next()
    }

    const token =
      ctx.request.input('turnstileToken') ||
      ctx.request.header('cf-turnstile-response') ||
      ctx.request.header('x-turnstile-token')

    if (!token || token === 'dev-bypass-token') {
      return next()
    }

    const clientIp = ctx.request.ip()
    const result = await TurnstileService.verify(token, clientIp)

    if (!result.success) {
      return ctx.response.status(403).json({
        error: 'CAPTCHA verification failed. Please complete the security challenge.',
        code: 'E_CAPTCHA_FAILED',
        details: result.errorCodes,
      })
    }

    return next()
  }
}
