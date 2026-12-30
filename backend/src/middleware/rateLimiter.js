import { redis } from '../config/redis.js'
import { AppError } from '../utils/AppError.js'

// Atomic fixed-window Lua script using INCR, EXPIRE, and TTL.
// Ensures EXPIRE is always paired with the first INCR so keys never leak without a TTL.
const FIXED_WINDOW_LUA = `
local current = redis.call('INCR', KEYS[1])
if current == 1 then
  redis.call('EXPIRE', KEYS[1], tonumber(ARGV[1]))
end
local ttl = redis.call('TTL', KEYS[1])
return { current, ttl }
`

export function createFixedWindowLimiter({
  prefix,
  maxRequests,
  windowSeconds,
  label,
  keyBy = 'user',
  failOpen = false,
}) {
  return async function rateLimitMiddleware(req, res, next) {
    let identifier
    if (keyBy === 'ip') {
      identifier = req.ip || req.socket?.remoteAddress || 'unknown'
    } else {
      if (!req.user?._id) {
        return next(new AppError('Authentication required before rate limiting.', 401, 'UNAUTHORIZED'))
      }
      identifier = req.user._id.toString()
    }

    const key = `rate:${prefix}:${identifier}`

    try {
      const result = await redis.eval(FIXED_WINDOW_LUA, 1, key, windowSeconds)
      const currentCount = Number(result[0])
      const ttlSeconds = Math.max(Number(result[1]), 0)
      const remaining = Math.max(maxRequests - currentCount, 0)

      res.setHeader('X-RateLimit-Limit', String(maxRequests))
      res.setHeader('X-RateLimit-Remaining', String(remaining))
      res.setHeader('X-RateLimit-Reset', String(ttlSeconds))

      if (currentCount > maxRequests) {
        res.setHeader('Retry-After', String(ttlSeconds))
        return next(
          new AppError(
            `Rate limit exceeded for ${label}. Limit is ${maxRequests} requests per 15 minutes. Try again in ${ttlSeconds}s.`,
            429,
            'RATE_LIMIT_EXCEEDED'
          )
        )
      }

      next()
    } catch {
      if (failOpen) return next()
      // Fail safely (fail-closed): never silently allow unlimited AI requests when Redis is down
      return next(
        new AppError(
          'Rate limiting service (Redis) is currently unavailable. Please try again shortly.',
          503,
          'RATE_LIMITER_UNAVAILABLE'
        )
      )
    }
  }
}

export const authRateLimiter = createFixedWindowLimiter({
  prefix: 'auth',
  maxRequests: 20,
  windowSeconds: 15 * 60,
  label: 'authentication attempts',
  keyBy: 'ip',
  failOpen: true,
})

export const resumeRateLimiter = createFixedWindowLimiter({
  prefix: 'resume',
  maxRequests: 3,
  windowSeconds: 15 * 60,
  label: 'resume extraction',
})

export const questionRateLimiter = createFixedWindowLimiter({
  prefix: 'questions',
  maxRequests: 5,
  windowSeconds: 15 * 60,
  label: 'question generation',
})
