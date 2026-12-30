import multer from 'multer'
import { config } from '../config/env.js'

export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500
  let code = err.code || 'INTERNAL_ERROR'
  let message = err.message || 'An unexpected error occurred.'

  if (err instanceof multer.MulterError) {
    statusCode = 400
    if (err.code === 'LIMIT_FILE_SIZE') {
      code = 'FILE_TOO_LARGE'
      message = `PDF file exceeds the ${config.maxUploadMb} MB size limit.`
    } else {
      code = 'UPLOAD_ERROR'
    }
  } else if (err.name === 'ValidationError') {
    statusCode = 400
    code = 'VALIDATION_ERROR'
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ')
  } else if (err.code === 11000) {
    statusCode = 409
    code = 'DUPLICATE_RESOURCE'
    message = 'An account with this email already exists.'
  } else if (err.name === 'CastError') {
    statusCode = 400
    code = 'INVALID_ID'
    message = 'Invalid resource identifier.'
  }

  if (statusCode >= 500) {
    console.error('[Server Error]', err.message)
    // Never leak unexpected internal error strings in production
    if (!err.isOperational && config.isProd) {
      message = 'An unexpected server error occurred. Please try again shortly.'
    }
  }

  res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
    },
  })
}
