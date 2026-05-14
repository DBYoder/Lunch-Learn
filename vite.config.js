import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    // In dev, forward /api calls to the Express server running on port 3000
    proxy: { '/api': 'http://localhost:3000' },
  },
})
