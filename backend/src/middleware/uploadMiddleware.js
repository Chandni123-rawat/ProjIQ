import multer from 'multer'
import { config } from '../config/env.js'
import { AppError } from '../utils/AppError.js'

const storage = multer.memoryStorage()

const fileFilter = (_req, file, cb) => {
  const isPdfMime = file.mimetype === 'application/pdf'
  const isPdfExt = file.originalname?.toLowerCase().endsWith('.pdf')

  if (!isPdfMime || !isPdfExt) {
    return cb(new AppError('Only PDF files (.pdf) are allowed.', 400, 'INVALID_FILE_TYPE'))
  }
  cb(null, true)
}

export const uploadPdf = multer({
  storage,
  limits: {
    fileSize: config.maxUploadBytes,
    files: 1,
  },
  fileFilter,
})
