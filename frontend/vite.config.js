import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const port = Number(env.VITE_PORT || 5176)
  const host = env.VITE_HOST || '127.0.0.1'

  return {
    plugins: [react(), tailwindcss()],
    server: {
      host,
      port,
      strictPort: true, // Fail instead of silently switching to another port
    },
    preview: {
      host,
      port,
      strictPort: true,
    },
  }
})
