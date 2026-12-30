import crypto from 'node:crypto'
import jwt from 'jsonwebtoken'
import { config } from '../config/env.js'
import { redis } from '../config/redis.js'
import User from '../models/User.js'
import { AppError } from '../utils/AppError.js'

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex')
}

export async function revokeToken(token) {
  if (!token) return
  try {
    const decoded = jwt.decode(token)
    const nowSec = Math.floor(Date.now() / 1000)
    const ttl = decoded?.exp ? Math.max(decoded.exp - nowSec, 1) : 7 * 24 * 60 * 60
    await redis.set(`revoked:${hashToken(token)}`, '1', 'EX', ttl)
  } catch (err) {
    console.error('[Auth] Failed to revoke token in Redis:', err.message)
  }
}

export function extractTokenFromRequest(req) {
  if (req.cookies?.projiq_token) {
    return req.cookies.projiq_token
  }
  const authHeader = req.headers.authorization || ''
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim()
  }
  return null
}

export async function requireAuth(req, res, next) {
  try {
    const token = extractTokenFromRequest(req)
    if (!token) {
      throw new AppError('Authentication required.', 401, 'UNAUTHORIZED')
    }

    try {
      const isRevoked = await redis.get(`revoked:${hashToken(token)}`)
      if (isRevoked) {
        throw new AppError('Session has been logged out.', 401, 'TOKEN_REVOKED')
      }
    } catch (err) {
      if (err instanceof AppError) throw err
      console.error('[Auth] Redis revocation check failed:', err.message)
    }

    const payload = jwt.verify(token, config.jwtSecret)
    const user = await User.findById(payload.sub)
    if (!user) {
      throw new AppError('Authenticated user no longer exists.', 401, 'USER_NOT_FOUND')
    }

    req.user = user
    req.token = token
    next()
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      return next(new AppError('Invalid or expired authentication token.', 401, 'INVALID_TOKEN'))
    }
    next(err)
  }
}
