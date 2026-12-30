import Redis from 'ioredis'
import { config } from './env.js'

export const redis = new Redis(config.redisUrl, {
  enableOfflineQueue: false,
  maxRetriesPerRequest: 1,
  connectTimeout: 2000,
  lazyConnect: true,
})

redis.on('error', (err) => {
  console.error('[Redis Error]', err.message)
})

export async function connectRedis() {
  try {
    await redis.connect()
    await redis.ping()
    console.log(`Connected to Redis at ${config.redisUrl}`)
  } catch (err) {
    console.error('Initial Redis connection warning:', err.message)
  }
}
