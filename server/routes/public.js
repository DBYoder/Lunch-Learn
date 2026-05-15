import { Router } from 'express'
import pool from '../db.js'

const router = Router()

// Map a races DB row → camelCase API shape the frontend expects
function raceToApi(row) {
  return {
    id:           row.id,
    name:         row.name,
    date:         row.date,
    dateShort:    row.date_short,
    distance:     row.distance,
    location:     row.location,
    elevation:    row.elevation,
    cutoff:       row.cutoff,
    entryFee:     row.entry_fee,
    status:       row.status,
    maxEntrants:  row.max_entrants,
    registered:   row.registered,
    description:  row.description,
    terrain:      row.terrain,
    startTime:    row.start_time,
    aidStations:  row.aid_stations,
    highlights:   row.highlights   || [],
    courseRecord: row.course_record || {},
    gpxSize:      row.gpx_size,
  }
}

// GET /api/races
router.get('/races', async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM races ORDER BY sort_order, id')
    res.json(rows.map(raceToApi))
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Database error' })
  }
})

// GET /api/races/:id
router.get('/races/:id', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM races WHERE id = $1', [req.params.id])
    if (!rows.length) return res.status(404).json({ error: 'Race not found' })
    res.json(raceToApi(rows[0]))
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Database error' })
  }
})

// GET /api/news
router.get('/news', async (_req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, date, title, body FROM news ORDER BY id DESC',
    )
    res.json(rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Database error' })
  }
})

// GET /api/results
router.get('/results', async (_req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, race_id, race_name, race_date, results FROM race_results ORDER BY sort_order, id',
    )
    res.json(rows.map(r => ({
      id:       r.id,
      raceId:   r.race_id,
      raceName: r.race_name,
      raceDate: r.race_date,
      results:  r.results || [],
    })))
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Database error' })
  }
})

// GET /api/standings
router.get('/standings', async (_req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, rank, name, points, races, best_time, badge FROM standings ORDER BY rank',
    )
    res.json(rows.map(r => ({
      id:       r.id,
      rank:     r.rank,
      name:     r.name,
      points:   r.points,
      races:    r.races,
      bestTime: r.best_time,
      badge:    r.badge,
    })))
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Database error' })
  }
})

// GET /api/gpx/:raceId
router.get('/gpx/:raceId', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM gpx_files WHERE race_id = $1',
      [req.params.raceId],
    )
    if (!rows.length) return res.status(404).json({ error: 'GPX not found' })
    const r = rows[0]
    res.json({
      raceId:      r.race_id,
      raceName:    r.race_name,
      filename:    r.filename,
      content:     r.content,
      sizeDisplay: r.size_display,
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Database error' })
  }
})

export default router
