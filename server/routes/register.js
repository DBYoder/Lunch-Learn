import { Router } from 'express'
import pool from '../db.js'

const router = Router()

router.post('/register', async (req, res) => {
  const {
    raceId, raceName,
    firstName, lastName, email, dob, phone, club,
    tShirt, emergencyName, emergencyPhone, medical,
  } = req.body

  if (!firstName || !lastName || !email || !raceId) {
    return res.status(400).json({ error: 'Missing required fields' })
  }

  try {
    await pool.query(
      `INSERT INTO registrations
         (race_id, race_name, first_name, last_name, email, dob, phone, club,
          t_shirt, emergency_name, emergency_phone, medical)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
      [raceId, raceName, firstName, lastName, email, dob, phone, club,
       tShirt, emergencyName, emergencyPhone, medical],
    )
    res.json({ ok: true })
  } catch (err) {
    console.error('Registration error:', err)
    res.status(500).json({ error: 'Database error' })
  }
})

export default router
