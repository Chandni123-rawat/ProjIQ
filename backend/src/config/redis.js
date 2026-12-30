import Redis from 'ioredis'
import { config } from './env.js'

export const redis = new Redis(config.redisUrl, {
  enableOfflineQueue: false,
  maxRetriesPerRequest: 1,
  connectTimeout: 10000,
  lazyConnect: true,
})

redis.on('error', (err) => {
  console.error('[Redis Error]', err.message)
})

function safeRedisLogUrl(urlString) {
  try {
    const parsed = new URL(urlString)
    if (parsed.password) parsed.password = '***'
    return parsed.toString()
  } catch {
    return 'configured Redis instance'
  }
}

export async function connectRedis() {
  try {
    await redis.connect()
    await redis.ping()
    console.log(`Connected to Redis at ${safeRedisLogUrl(config.redisUrl)}`)
  } catch (err) {
    console.error('Initial Redis connection warning:', err.message)
  }
}
