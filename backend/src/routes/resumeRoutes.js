import express from 'express'
import { config } from '../config/env.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { resumeRateLimiter } from '../middleware/rateLimiter.js'
import { uploadPdf } from '../middleware/uploadMiddleware.js'
import Project from '../models/Project.js'
import { AppError } from '../utils/AppError.js'

const router = express.Router()

router.post(
  '/upload',
  requireAuth,
  resumeRateLimiter,
  uploadPdf.single('resume'),
  async (req, res, next) => {
    try {
      if (!req.file) {
        throw new AppError('Please attach a PDF file under the "resume" field.', 400, 'FILE_REQUIRED')
      }

      const header = req.file.buffer.subarray(0, 5).toString('utf8')
      if (header !== '%PDF-') {
        throw new AppError('Uploaded file does not have a valid PDF signature.', 400, 'INVALID_PDF_CONTENT')
      }

      const formData = new FormData()
      formData.append(
        'file',
        new Blob([req.file.buffer], { type: 'application/pdf' }),
        req.file.originalname || 'resume.pdf'
      )

      let aiResponse
      try {
        aiResponse = await fetch(`${config.aiServiceUrl}/extract-projects`, {
          method: 'POST',
          headers: config.internalApiKey
            ? { 'X-Internal-API-Key': config.internalApiKey }
            : {},
          body: formData,
          signal: AbortSignal.timeout(45000),
        })
      } catch (fetchErr) {
        if (fetchErr?.name === 'TimeoutError') {
          throw new AppError(
            'AI extraction timed out. Please try again.',
            504,
            'AI_TIMEOUT'
          )
        }
        throw new AppError(
          'AI extraction service is currently unavailable.',
          503,
          'AI_SERVICE_UNAVAILABLE'
        )
      }

      const aiPayload = await aiResponse.json().catch(() => null)
      if (!aiResponse.ok) {
        const message = aiPayload?.detail || 'Failed to extract projects from resume.'
        throw new AppError(
          message,
          aiResponse.status >= 500 ? 502 : aiResponse.status,
          'AI_EXTRACTION_FAILED'
        )
      }

      const extracted = Array.isArray(aiPayload?.projects) ? aiPayload.projects : []
      if (extracted.length === 0) {
        return res.status(200).json({
          success: true,
          data: {
            fileName: req.file.originalname,
            projects: [],
            message: 'No projects were detected in the uploaded resume.',
          },
        })
      }

      const docsToInsert = extracted.map((proj) => ({
        userId: req.user._id,
        name: proj.name,
        description: proj.description,
        techStack: Array.isArray(proj.tech_stack) ? proj.tech_stack : [],
        features: Array.isArray(proj.features) ? proj.features : [],
      }))

      const savedProjects = await Project.insertMany(docsToInsert)

      res.status(200).json({
        success: true,
        data: {
          fileName: req.file.originalname,
          projects: savedProjects,
        },
      })
    } catch (err) {
      next(err)
    }
  }
)

export default router
