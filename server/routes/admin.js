import { Router } from 'express'
import pool from '../db.js'

const router = Router()

// ── Auth middleware ──────────────────────────────────────────────
function requireToken(req, res, next) {
  const token = process.env.ADMIN_TOKEN
  if (!token) return res.status(503).json({ error: 'ADMIN_TOKEN not configured on server' })
  const auth = req.headers.authorization || ''
  if (auth !== `Bearer ${token}`) return res.status(401).json({ error: 'Unauthorized' })
  next()
}

// ── Registrations (read-only) ────────────────────────────────────
router.get('/registrations', requireToken, async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT * FROM registrations ORDER BY created_at DESC`,
    )
    res.json(rows)
  } catch (err) {
    console.error('Admin registrations error:', err)
    res.status(500).json({ error: 'Database error' })
  }
})

// ── News CRUD ─────────────────────────────────────────────────────
router.post('/admin/news', requireToken, async (req, res) => {
  const { date, title, body } = req.body
  if (!title) return res.status(400).json({ error: 'Title required' })
  try {
    const { rows } = await pool.query(
      `INSERT INTO news (date, title, body) VALUES ($1, $2, $3) RETURNING *`,
      [date, title, body],
    )
    res.json(rows[0])
  } catch (err) {
    console.error(err); res.status(500).json({ error: 'Database error' })
  }
})

router.put('/admin/news/:id', requireToken, async (req, res) => {
  const { date, title, body } = req.body
  try {
    const { rows } = await pool.query(
      `UPDATE news SET date=$1, title=$2, body=$3, updated_at=NOW() WHERE id=$4 RETURNING *`,
      [date, title, body, req.params.id],
    )
    if (!rows.length) return res.status(404).json({ error: 'Not found' })
    res.json(rows[0])
  } catch (err) {
    console.error(err); res.status(500).json({ error: 'Database error' })
  }
})

router.delete('/admin/news/:id', requireToken, async (req, res) => {
  try {
    await pool.query('DELETE FROM news WHERE id=$1', [req.params.id])
    res.status(204).end()
  } catch (err) {
    console.error(err); res.status(500).json({ error: 'Database error' })
  }
})

// ── Races CRUD ────────────────────────────────────────────────────
function raceFromBody(body) {
  const highlights = Array.isArray(body.highlights)
    ? body.highlights
    : String(body.highlights || '').split(',').map(s => s.trim()).filter(Boolean)
  return {
    name:         body.name         || '',
    date:         body.date         || '',
    date_short:   body.dateShort    || '',
    distance:     body.distance     || '',
    location:     body.location     || '',
    elevation:    body.elevation    || '',
    cutoff:       body.cutoff       || '',
    entry_fee:    body.entryFee     || '',
    status:       body.status       || 'open',
    max_entrants: parseInt(body.maxEntrants)  || 0,
    registered:   parseInt(body.registered)   || 0,
    description:  body.description  || '',
    terrain:      body.terrain      || '',
    start_time:   body.startTime    || '',
    aid_stations: parseInt(body.aidStations)  || 0,
    highlights:   JSON.stringify(highlights),
    course_record: JSON.stringify(body.courseRecord || {}),
    gpx_size:     body.gpxSize      || '',
  }
}

router.post('/admin/races', requireToken, async (req, res) => {
  const r = raceFromBody(req.body)
  try {
    const { rows } = await pool.query(
      `INSERT INTO races
         (name, date, date_short, distance, location, elevation, cutoff, entry_fee,
          status, max_entrants, registered, description, terrain, start_time,
          aid_stations, highlights, course_record, gpx_size)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
       RETURNING id`,
      [r.name, r.date, r.date_short, r.distance, r.location, r.elevation, r.cutoff,
       r.entry_fee, r.status, r.max_entrants, r.registered, r.description, r.terrain,
       r.start_time, r.aid_stations, r.highlights, r.course_record, r.gpx_size],
    )
    res.json({ id: rows[0].id })
  } catch (err) {
    console.error(err); res.status(500).json({ error: 'Database error' })
  }
})

router.put('/admin/races/:id', requireToken, async (req, res) => {
  const r = raceFromBody(req.body)
  try {
    await pool.query(
      `UPDATE races SET
         name=$1, date=$2, date_short=$3, distance=$4, location=$5, elevation=$6,
         cutoff=$7, entry_fee=$8, status=$9, max_entrants=$10, registered=$11,
         description=$12, terrain=$13, start_time=$14, aid_stations=$15,
         highlights=$16, course_record=$17, gpx_size=$18, updated_at=NOW()
       WHERE id=$19`,
      [r.name, r.date, r.date_short, r.distance, r.location, r.elevation, r.cutoff,
       r.entry_fee, r.status, r.max_entrants, r.registered, r.description, r.terrain,
       r.start_time, r.aid_stations, r.highlights, r.course_record, r.gpx_size,
       req.params.id],
    )
    res.json({ ok: true })
  } catch (err) {
    console.error(err); res.status(500).json({ error: 'Database error' })
  }
})

router.delete('/admin/races/:id', requireToken, async (req, res) => {
  try {
    await pool.query('DELETE FROM races WHERE id=$1', [req.params.id])
    res.status(204).end()
  } catch (err) {
    console.error(err); res.status(500).json({ error: 'Database error' })
  }
})

// ── Results CRUD ──────────────────────────────────────────────────
router.post('/admin/results', requireToken, async (req, res) => {
  const { raceId, raceName, raceDate, results } = req.body
  try {
    const { rows } = await pool.query(
      `INSERT INTO race_results (race_id, race_name, race_date, results)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [raceId, raceName, raceDate, JSON.stringify(results || [])],
    )
    res.json({ id: rows[0].id })
  } catch (err) {
    console.error(err); res.status(500).json({ error: 'Database error' })
  }
})

router.put('/admin/results/:id', requireToken, async (req, res) => {
  const { raceId, raceName, raceDate, results } = req.body
  try {
    await pool.query(
      `UPDATE race_results
         SET race_id=$1, race_name=$2, race_date=$3, results=$4
       WHERE id=$5`,
      [raceId, raceName, raceDate, JSON.stringify(results || []), req.params.id],
    )
    res.json({ ok: true })
  } catch (err) {
    console.error(err); res.status(500).json({ error: 'Database error' })
  }
})

router.delete('/admin/results/:id', requireToken, async (req, res) => {
  try {
    await pool.query('DELETE FROM race_results WHERE id=$1', [req.params.id])
    res.status(204).end()
  } catch (err) {
    console.error(err); res.status(500).json({ error: 'Database error' })
  }
})

// ── Standings — full replace ──────────────────────────────────────
router.put('/admin/standings', requireToken, async (req, res) => {
  const rows = req.body
  if (!Array.isArray(rows)) return res.status(400).json({ error: 'Expected array' })
  try {
    await pool.query('DELETE FROM standings')
    for (const s of rows) {
      await pool.query(
        `INSERT INTO standings (rank, name, points, races, best_time, badge)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [s.rank || 0, s.name || '', s.points || 0, s.races || 0, s.bestTime || '', s.badge || ''],
      )
    }
    res.json({ ok: true })
  } catch (err) {
    console.error(err); res.status(500).json({ error: 'Database error' })
  }
})

// ── GPX files ─────────────────────────────────────────────────────
router.post('/admin/gpx', requireToken, async (req, res) => {
  const { raceId, raceName, filename, content, sizeDisplay } = req.body
  try {
    await pool.query(
      `INSERT INTO gpx_files (race_id, race_name, filename, content, size_display)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (race_id) DO UPDATE
         SET race_name=$2, filename=$3, content=$4, size_display=$5, updated_at=NOW()`,
      [raceId, raceName, filename, content, sizeDisplay],
    )
    res.json({ ok: true })
  } catch (err) {
    console.error(err); res.status(500).json({ error: 'Database error' })
  }
})

router.delete('/admin/gpx/:raceId', requireToken, async (req, res) => {
  try {
    await pool.query('DELETE FROM gpx_files WHERE race_id=$1', [req.params.raceId])
    res.status(204).end()
  } catch (err) {
    console.error(err); res.status(500).json({ error: 'Database error' })
  }
})

export default router
