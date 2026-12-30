import app from './app.js'
import { connectDB } from './config/db.js'
import { config } from './config/env.js'
import { connectRedis } from './config/redis.js'

async function startServer() {
  try {
    await connectDB()
    await connectRedis()
    app.listen(config.port, config.host, () => {
      console.log(`ProjIQ backend listening on http://${config.host}:${config.port}`)
    })
  } catch (err) {
    console.error('Failed to start backend:', err.message)
    process.exit(1)
  }
}

startServer()
