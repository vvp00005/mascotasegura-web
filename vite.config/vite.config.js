import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// En local, la SPA llama a /api sobre el mismo origen: si ejecutas también el
// servidor (npm run dev:server) Vite reenvía esas peticiones a Express.
const API = process.env.API_URL || 'http://localhost:3001'

export default defineConfig({
  plugins: [tailwindcss()],
  server: {
    proxy: {
      '/api': { target: API, changeOrigin: true },
    },
  },
  preview: {
    proxy: {
      '/api': { target: API, changeOrigin: true },
    },
  },
})
