import bcrypt from 'bcrypt'
import express from 'express'
import jwt from 'jsonwebtoken'
import { config } from '../config/env.js'
import {
  extractTokenFromRequest,
  requireAuth,
  revokeToken,
} from '../middleware/authMiddleware.js'
import { authRateLimiter } from '../middleware/rateLimiter.js'
import User from '../models/User.js'
import { AppError } from '../utils/AppError.js'

const router = express.Router()

const COOKIE_NAME = 'projiq_token'

function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: config.isProd ? 'none' : 'lax',
    secure: config.isProd,
  }
}

function issueAuthCookie(res, userId) {
  const token = jwt.sign({ sub: userId.toString() }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  })

  res.cookie(COOKIE_NAME, token, {
    ...getCookieOptions(),
    maxAge: 7 * 24 * 60 * 60 * 1000,
  })

  return token
}

function serializeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  }
}

router.post('/register', authRateLimiter, async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {}

    if (!name?.trim() || !email?.trim() || !password) {
      throw new AppError('Name, email, and password are required.', 400, 'VALIDATION_ERROR')
    }
    if (typeof password !== 'string' || password.length < 6) {
      throw new AppError('Password must be at least 6 characters.', 400, 'VALIDATION_ERROR')
    }

    const normalizedEmail = email.trim().toLowerCase()
    const existing = await User.findOne({ email: normalizedEmail })
    if (existing) {
      throw new AppError('An account with this email already exists.', 409, 'EMAIL_EXISTS')
    }

    const passwordHash = await bcrypt.hash(password, 10)
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
    })

    issueAuthCookie(res, user._id)

    res.status(201).json({
      success: true,
      data: {
        user: serializeUser(user),
      },
    })
  } catch (err) {
    next(err)
  }
})

router.post('/login', authRateLimiter, async (req, res, next) => {
  try {
    const { email, password } = req.body || {}

    if (!email?.trim() || !password) {
      throw new AppError('Email and password are required.', 400, 'VALIDATION_ERROR')
    }

    const normalizedEmail = email.trim().toLowerCase()
    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash')

    if (!user) {
      throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS')
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash)
    if (!isMatch) {
      throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS')
    }

    issueAuthCookie(res, user._id)

    res.json({
      success: true,
      data: {
        user: serializeUser(user),
      },
    })
  } catch (err) {
    next(err)
  }
})

router.get('/me', requireAuth, (req, res) => {
  res.json({
    success: true,
    data: {
      user: serializeUser(req.user),
    },
  })
})

router.post('/logout', async (req, res) => {
  const token = extractTokenFromRequest(req)
  await revokeToken(token)

  res.clearCookie(COOKIE_NAME, getCookieOptions())

  res.json({
    success: true,
    data: {
      message: 'Logged out successfully.',
    },
  })
})

export default router
