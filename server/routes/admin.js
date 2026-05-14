import { Router } from 'express'
import pool from '../db.js'

const router = Router()

function requireToken(req, res, next) {
  const token = process.env.ADMIN_TOKEN
  if (!token) return res.status(503).json({ error: 'ADMIN_TOKEN not configured on server' })
  const auth = req.headers.authorization || ''
  if (auth !== `Bearer ${token}`) return res.status(401).json({ error: 'Unauthorized' })
  next()
}

router.get('/registrations', requireToken, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT * FROM registrations ORDER BY created_at DESC`,
    )
    res.json(rows)
  } catch (err) {
    console.error('Admin fetch error:', err)
    res.status(500).json({ error: 'Database error' })
  }
})

export default router
