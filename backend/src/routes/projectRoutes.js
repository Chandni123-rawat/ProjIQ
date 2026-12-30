import express from 'express'
import mongoose from 'mongoose'
import { requireAuth } from '../middleware/authMiddleware.js'
import Project from '../models/Project.js'
import { AppError } from '../utils/AppError.js'

const router = express.Router()

router.use(requireAuth)

function normalizeStringArray(value) {
  if (!Array.isArray(value)) return []
  return value.map((item) => String(item).trim()).filter(Boolean)
}

router.get('/', async (req, res, next) => {
  try {
    const projects = await Project.find({ userId: req.user._id }).sort({ createdAt: -1 })
    res.json({
      success: true,
      data: { projects },
    })
  } catch (err) {
    next(err)
  }
})

router.post('/', async (req, res, next) => {
  try {
    const { name, description, techStack, features } = req.body || {}

    if (!name?.trim() || !description?.trim()) {
      throw new AppError('Project name and description are required.', 400, 'VALIDATION_ERROR')
    }

    const project = await Project.create({
      userId: req.user._id,
      name: name.trim(),
      description: description.trim(),
      techStack: normalizeStringArray(techStack),
      features: normalizeStringArray(features),
    })

    res.status(201).json({
      success: true,
      data: { project },
    })
  } catch (err) {
    next(err)
  }
})

router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      throw new AppError('Invalid project ID.', 400, 'INVALID_ID')
    }

    const project = await Project.findOne({
      _id: req.params.id,
      userId: req.user._id,
    })

    if (!project) {
      throw new AppError('Project not found.', 404, 'PROJECT_NOT_FOUND')
    }

    res.json({
      success: true,
      data: { project },
    })
  } catch (err) {
    next(err)
  }
})

router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      throw new AppError('Invalid project ID.', 400, 'INVALID_ID')
    }

    const deleted = await Project.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    })

    if (!deleted) {
      throw new AppError('Project not found.', 404, 'PROJECT_NOT_FOUND')
    }

    res.json({
      success: true,
      data: {
        message: 'Project deleted.',
        id: deleted._id,
      },
    })
  } catch (err) {
    next(err)
  }
})

export default router
