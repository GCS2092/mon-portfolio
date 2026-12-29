import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'https://mon-portfolio-nine-iota.vercel.app',
        changeOrigin: true,
        bypass: (req) => (req.method === 'GET' ? undefined : false),
      },
    },
  },
  plugins: [react()],
})
