import 'dotenv/config'
import express from 'express'
import { fileURLToPath } from 'url'
import path from 'path'
import cors from 'cors'
import { initDb } from './db.js'
import registerRoute from './routes/register.js'
import adminRoute from './routes/admin.js'
import publicRoute from './routes/public.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())

// API routes
app.use('/api', registerRoute)
app.use('/api', adminRoute)
app.use('/api', publicRoute)

// Health check
app.get('/api/health', (_req, res) => res.json({ ok: true }))

// Serve Vite build whenever a dist/ folder exists
// (in dev, run `npm run dev` instead — Vite runs on its own port and proxies /api here)
if (process.env.NODE_ENV !== 'development') {
  const distPath = path.join(__dirname, '../dist')
  app.use(express.static(distPath))
  app.get('*', (_req, res) => res.sendFile(path.join(distPath, 'index.html')))
}

await initDb()
app.listen(PORT, () => console.log(`TrailBlaze '98 server on port ${PORT}`))
