import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import { redisService } from '#services/redis_service'

export default class RateLimitMiddleware {
  async handle(ctx: HttpContext, next: NextFn, options?: { maxRequests?: number; windowSeconds?: number }) {
    const maxRequests = options?.maxRequests || 60
    const windowSeconds = options?.windowSeconds || 60

    const identifier = ctx.auth.user ? `user:${ctx.auth.user.id}` : `ip:${ctx.request.ip()}`
    const key = `ratelimit:${ctx.route?.pattern || 'api'}:${identifier}`

    const countStr = await redisService.get(key)
    const currentCount = countStr ? Number.parseInt(countStr, 10) : 0

    if (currentCount >= maxRequests) {
      ctx.response.header('Retry-After', windowSeconds.toString())
      return ctx.response.status(429).json({
        error: 'Too many requests. Please slow down and try again later.',
        code: 'E_RATE_LIMIT_EXCEEDED',
      })
    }

    await redisService.set(key, (currentCount + 1).toString(), windowSeconds)
    ctx.response.header('X-RateLimit-Limit', maxRequests.toString())
    ctx.response.header('X-RateLimit-Remaining', (maxRequests - currentCount - 1).toString())

    return next()
  }
}
