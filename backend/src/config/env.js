import dotenv from 'dotenv'

dotenv.config()

const maxUploadMb = Number(process.env.MAX_UPLOAD_SIZE_MB || 5)
const rawOrigins = process.env.CLIENT_ORIGIN || 'http://127.0.0.1:5176'

export const config = {
  isProd: process.env.NODE_ENV === 'production',
  host: process.env.HOST || '127.0.0.1',
  port: Number(process.env.PORT || 5005),
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/projiq',
  redisUrl: process.env.REDIS_URL || 'redis://127.0.0.1:6385',
  aiServiceUrl: process.env.AI_SERVICE_URL || 'http://127.0.0.1:8005',
  internalApiKey: (process.env.INTERNAL_API_KEY || '').trim(),
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientOrigin: rawOrigins,
  clientOrigins: rawOrigins
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  maxUploadBytes: maxUploadMb * 1024 * 1024,
  maxUploadMb,
}

if (!config.jwtSecret) {
  throw new Error('JWT_SECRET environment variable is required.')
}
