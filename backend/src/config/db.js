import mongoose from 'mongoose'
import { config } from './env.js'

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function connectDB(maxRetries = 5, delayMs = 2000) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      await mongoose.connect(config.mongoUri)
      console.log('Connected to MongoDB')
      return
    } catch (err) {
      console.error(`MongoDB connection attempt ${attempt}/${maxRetries} failed:`, err.message)
      if (attempt === maxRetries) {
        throw err
      }
      await wait(delayMs)
    }
  }
}
