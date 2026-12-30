import express from 'express'
import mongoose from 'mongoose'
import { config } from '../config/env.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { questionRateLimiter } from '../middleware/rateLimiter.js'
import Project from '../models/Project.js'
import { AppError } from '../utils/AppError.js'

const router = express.Router()

const VALID_CATEGORIES = new Set([
  'Technical Fundamentals',
  'Backend Implementation',
  'System Architecture',
])

router.post('/stream', requireAuth, questionRateLimiter, async (req, res, next) => {
  try {
    const { projectId, category } = req.body || {}

    if (!projectId || !mongoose.Types.ObjectId.isValid(projectId)) {
      throw new AppError('A valid projectId is required.', 400, 'INVALID_PROJECT_ID')
    }
    if (!VALID_CATEGORIES.has(category)) {
      throw new AppError('A valid single category is required.', 400, 'INVALID_CATEGORY')
    }

    // Enforce project ownership before calling FastAPI
    const project = await Project.findOne({
      _id: projectId,
      userId: req.user._id,
    })

    if (!project) {
      throw new AppError('Project not found.', 404, 'PROJECT_NOT_FOUND')
    }

    const abortController = new AbortController()
    req.on('close', () => {
      abortController.abort()
    })

    let upstream
    try {
      upstream = await fetch(`${config.aiServiceUrl}/generate-questions/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(config.internalApiKey ? { 'X-Internal-API-Key': config.internalApiKey } : {}),
        },
        body: JSON.stringify({
          project: {
            name: project.name,
            description: project.description,
            tech_stack: project.techStack || [],
            features: project.features || [],
          },
          category,
        }),
        signal: abortController.signal,
      })
    } catch {
      throw new AppError(
        'AI question generation service is currently unavailable.',
        503,
        'AI_SERVICE_UNAVAILABLE'
      )
    }

    if (!upstream.ok || !upstream.body) {
      throw new AppError(
        'AI question generation service returned an error.',
        502,
        'AI_STREAM_ERROR'
      )
    }

    // Forward SSE stream without buffering the entire response
    res.status(200)
    res.setHeader('Content-Type', 'text/event-stream')
    res.setHeader('Cache-Control', 'no-cache')
    res.setHeader('Connection', 'keep-alive')
    res.setHeader('X-Accel-Buffering', 'no')
    res.flushHeaders()

    const reader = upstream.body.getReader()
    try {
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        if (value) {
          res.write(Buffer.from(value))
        }
      }
    } catch (streamErr) {
      if (streamErr.name !== 'AbortError') {
        res.write(
          `event: error\ndata: ${JSON.stringify({
            code: 'STREAM_INTERRUPTED',
            message: 'Stream connection interrupted.',
          })}\n\n`
        )
      }
    } finally {
      res.end()
    }
  } catch (err) {
    next(err)
  }
})

export default router
