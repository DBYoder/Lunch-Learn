import pg from 'pg'
const { Pool } = pg

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV !== 'development' ? { rejectUnauthorized: false } : false,
})

// ──────────────────────────────────────────────────────────────
// Seed data (used only on first boot when tables are empty)
// ──────────────────────────────────────────────────────────────

const SEED_RACES = [
  { id: 1, name: 'Spring Thaw 5K', date: 'May 15, 1998', date_short: '15 MAY', distance: '5K', location: 'Riverside Park, Millfield', elevation: '+85m', cutoff: '1:30:00', entry_fee: '$15.00', status: 'open', max_entrants: 200, registered: 147, description: 'The season opener. A fast, flat 5K along the river path. Ideal for first-timers and speedsters alike. Two water stations. Finisher medal and t-shirt included.', terrain: 'Gravel path, grass', start_time: '8:00 AM', aid_stations: 2, highlights: ['Flat course', 'PB-friendly', 'Family welcome', 'Post-race BBQ'], course_record: { time: '0:17:42', holder: 'D. Hartley', year: 1996 }, gpx_size: '42 KB', sort_order: 1 },
  { id: 2, name: 'Ridge Runner 10K', date: 'Jun 7, 1998', date_short: '07 JUN', distance: '10K', location: 'Hawk Ridge Trail, Stoneback', elevation: '+320m', cutoff: '2:00:00', entry_fee: '$20.00', status: 'open', max_entrants: 150, registered: 89, description: 'Climb the ridge, descend fast. Technical trail with exposed rocky sections near the summit. Mandatory whistle. Stunning views at KM 6.', terrain: 'Rocky trail, single-track', start_time: '7:30 AM', aid_stations: 3, highlights: ['Summit views', 'Technical descent', 'Trail shoes required', 'Drop bags allowed'], course_record: { time: '0:44:08', holder: 'S. Chen', year: 1997 }, gpx_size: '78 KB', sort_order: 2 },
  { id: 3, name: 'Forest Half', date: 'Jul 19, 1998', date_short: '19 JUL', distance: '21.1K', location: 'Greenwood State Forest', elevation: '+640m', cutoff: '4:00:00', entry_fee: '$25.00', status: 'open', max_entrants: 100, registered: 34, description: 'Deep into the Greenwood. Shaded canopy for most of the route. Two significant climbs at KM 8 and KM 16. Night-start option available.', terrain: 'Forest trail, dirt fire road', start_time: '6:00 AM', aid_stations: 5, highlights: ['Shaded course', 'Night-start option', 'Drop bag at KM 10', 'Mandatory kit check'], course_record: { time: '1:42:55', holder: 'M. Okafor', year: 1997 }, gpx_size: '134 KB', sort_order: 3 },
  { id: 4, name: 'Mountain Ultra 50K', date: 'Aug 30, 1998', date_short: '30 AUG', distance: '50K', location: 'Blue Mountain Peak Circuit', elevation: '+2,100m', cutoff: '12:00:00', entry_fee: '$45.00', status: 'open', max_entrants: 75, registered: 12, description: 'The crown jewel of the series. Three major summits. Self-sufficiency required between aid stations. Medical team on course. UTMB qualifying points.', terrain: 'Alpine, scramble, technical trail', start_time: '5:00 AM', aid_stations: 7, highlights: ['UTMB points', '3 summits', 'Mandatory gear list', 'Pacers allowed from KM 35'], course_record: { time: '5:12:40', holder: 'J. Vasquez', year: 1997 }, gpx_size: '287 KB', sort_order: 4 },
  { id: 5, name: 'Autumn Classic Marathon', date: 'Oct 11, 1998', date_short: '11 OCT', distance: '42.2K', location: 'City to Summit Route, Millfield', elevation: '+890m', cutoff: '8:00:00', entry_fee: '$35.00', status: 'upcoming', max_entrants: 300, registered: 0, description: 'Point-to-point marathon through autumn foliage. Road and trail mix. BQ-qualifying course. Shuttle buses to start line. Registration opens August 1.', terrain: 'Road, packed gravel, trail', start_time: '7:00 AM', aid_stations: 10, highlights: ['BQ-qualifying', 'Point-to-point', 'Shuttle provided', 'Autumn colours'], course_record: { time: '2:48:12', holder: 'P. Nkemdi', year: 1996 }, gpx_size: '198 KB', sort_order: 5 },
  { id: 6, name: 'Winter Warrior 10K', date: 'Dec 5, 1998', date_short: '05 DEC', distance: '10K', location: 'Snowfield Recreation Park', elevation: '+210m', cutoff: '2:30:00', entry_fee: '$20.00', status: 'upcoming', max_entrants: 100, registered: 0, description: 'End the year strong. Snow and ice likely. Yaktrax recommended. Hot soup and mulled cider at the finish. Fancy dress encouraged.', terrain: 'Snow trail, packed ice', start_time: '10:00 AM', aid_stations: 2, highlights: ['Fancy dress welcome', 'Hot finish line food', 'Yaktrax recommended', 'Awards ceremony'], course_record: { time: '0:46:30', holder: 'T. Bjornsen', year: 1997 }, gpx_size: '62 KB', sort_order: 6 },
]

const SEED_NEWS = [
  { date: 'Apr 20, 1998', title: 'Mountain Ultra Now UTMB Qualifying', body: "The Mountain Ultra 50K has been awarded ITRA points for the 1998 edition. See race page for details." },
  { date: 'Apr 15, 1998', title: 'Spring Thaw 5K — 75% Full', body: 'Only 53 places remain for the May 15 event. Enter before April 30 to guarantee your spot.' },
  { date: 'Apr 10, 1998', title: 'New GPX Files Available', body: 'Updated GPX tracks for Ridge Runner 10K now include waypoints for aid stations. Download from the GPX page.' },
  { date: 'Mar 28, 1998', title: 'Series Website Launched', body: "Welcome to the official TrailBlaze '98 Running Series website. Bookmark this page for all updates." },
]

const SEED_RESULTS = [
  {
    race_id: 1, race_name: 'Spring Thaw 5K 1997', race_date: 'May 16, 1997', sort_order: 1,
    results: [
      { place: 1,  name: 'D. Hartley',  bib: 101, time: '0:17:42', pace: '3:32/km', cat: 'M30-39', catPlace: 1 },
      { place: 2,  name: 'K. Petrov',   bib: 44,  time: '0:18:21', pace: '3:40/km', cat: 'M20-29', catPlace: 1 },
      { place: 3,  name: 'S. Chen',     bib: 208, time: '0:19:05', pace: '3:49/km', cat: 'F25-29', catPlace: 1 },
      { place: 4,  name: 'B. Owusu',    bib: 77,  time: '0:19:44', pace: '3:57/km', cat: 'M40-49', catPlace: 1 },
      { place: 5,  name: 'L. Martinez', bib: 132, time: '0:20:11', pace: '4:02/km', cat: 'F30-39', catPlace: 1 },
      { place: 6,  name: 'P. Walsh',    bib: 55,  time: '0:20:58', pace: '4:12/km', cat: 'M20-29', catPlace: 2 },
      { place: 7,  name: 'A. Kowalski', bib: 89,  time: '0:21:33', pace: '4:19/km', cat: 'M50-59', catPlace: 1 },
      { place: 8,  name: 'R. Singh',    bib: 164, time: '0:22:10', pace: '4:26/km', cat: 'M30-39', catPlace: 2 },
      { place: 9,  name: 'N. Adeyemi',  bib: 201, time: '0:22:47', pace: '4:33/km', cat: 'F20-29', catPlace: 2 },
      { place: 10, name: 'T. Bjornsen', bib: 17,  time: '0:23:04', pace: '4:37/km', cat: 'M60+',   catPlace: 1 },
      { place: 11, name: 'H. Yamamoto', bib: 143, time: '0:23:29', pace: '4:42/km', cat: 'F30-39', catPlace: 2 },
      { place: 12, name: 'C. Dubois',   bib: 66,  time: '0:24:01', pace: '4:48/km', cat: 'M40-49', catPlace: 2 },
      { place: 13, name: 'E. Novak',    bib: 188, time: '0:24:55', pace: '4:59/km', cat: 'M30-39', catPlace: 3 },
      { place: 14, name: 'V. Osei',     bib: 112, time: '0:25:38', pace: '5:08/km', cat: 'F40-49', catPlace: 1 },
      { place: 15, name: 'M. Okafor',   bib: 37,  time: '0:26:11', pace: '5:14/km', cat: 'M20-29', catPlace: 3 },
    ],
  },
  {
    race_id: 2, race_name: 'Ridge Runner 10K 1997', race_date: 'Jun 8, 1997', sort_order: 2,
    results: [
      { place: 1,  name: 'S. Chen',     bib: 208, time: '0:44:08', pace: '4:25/km', cat: 'F25-29', catPlace: 1 },
      { place: 2,  name: 'M. Okafor',   bib: 37,  time: '0:45:22', pace: '4:32/km', cat: 'M20-29', catPlace: 1 },
      { place: 3,  name: 'D. Hartley',  bib: 101, time: '0:46:01', pace: '4:36/km', cat: 'M30-39', catPlace: 1 },
      { place: 4,  name: 'J. Vasquez',  bib: 55,  time: '0:46:55', pace: '4:42/km', cat: 'M30-39', catPlace: 2 },
      { place: 5,  name: 'B. Owusu',    bib: 77,  time: '0:48:19', pace: '4:50/km', cat: 'M40-49', catPlace: 1 },
      { place: 6,  name: 'L. Martinez', bib: 132, time: '0:49:44', pace: '4:58/km', cat: 'F30-39', catPlace: 1 },
      { place: 7,  name: 'T. Bjornsen', bib: 17,  time: '0:51:08', pace: '5:07/km', cat: 'M60+',   catPlace: 1 },
      { place: 8,  name: 'A. Kowalski', bib: 89,  time: '0:52:33', pace: '5:15/km', cat: 'M50-59', catPlace: 1 },
      { place: 9,  name: 'R. Singh',    bib: 164, time: '0:54:01', pace: '5:24/km', cat: 'M30-39', catPlace: 3 },
      { place: 10, name: 'K. Petrov',   bib: 44,  time: '0:55:47', pace: '5:35/km', cat: 'M20-29', catPlace: 2 },
    ],
  },
  {
    race_id: 3, race_name: 'Winter Classic 10K 1997', race_date: 'Dec 6, 1997', sort_order: 3,
    results: [
      { place: 1, name: 'T. Bjornsen', bib: 17,  time: '0:46:30', pace: '4:39/km', cat: 'M60+',   catPlace: 1 },
      { place: 2, name: 'J. Vasquez',  bib: 55,  time: '0:47:12', pace: '4:43/km', cat: 'M30-39', catPlace: 1 },
      { place: 3, name: 'S. Chen',     bib: 208, time: '0:48:05', pace: '4:49/km', cat: 'F25-29', catPlace: 1 },
      { place: 4, name: 'D. Hartley',  bib: 101, time: '0:48:55', pace: '4:54/km', cat: 'M30-39', catPlace: 2 },
      { place: 5, name: 'N. Adeyemi',  bib: 201, time: '0:50:22', pace: '5:02/km', cat: 'F20-29', catPlace: 1 },
      { place: 6, name: 'B. Owusu',    bib: 77,  time: '0:51:40', pace: '5:10/km', cat: 'M40-49', catPlace: 1 },
      { place: 7, name: 'L. Martinez', bib: 132, time: '0:53:11', pace: '5:19/km', cat: 'F30-39', catPlace: 1 },
      { place: 8, name: 'M. Okafor',   bib: 37,  time: '0:54:30', pace: '5:27/km', cat: 'M20-29', catPlace: 1 },
    ],
  },
]

const SEED_STANDINGS = [
  { rank: 1, name: 'S. Chen',     points: 340, races: 3, best_time: '0:44:08', badge: '🥇' },
  { rank: 2, name: 'D. Hartley',  points: 320, races: 3, best_time: '0:17:42', badge: '🥈' },
  { rank: 3, name: 'J. Vasquez',  points: 290, races: 2, best_time: '0:46:55', badge: '🥉' },
  { rank: 4, name: 'M. Okafor',   points: 275, races: 3, best_time: '0:45:22', badge: '' },
  { rank: 5, name: 'B. Owusu',    points: 260, races: 3, best_time: '0:48:19', badge: '' },
  { rank: 6, name: 'L. Martinez', points: 245, races: 3, best_time: '0:49:44', badge: '' },
  { rank: 7, name: 'T. Bjornsen', points: 240, races: 3, best_time: '0:46:30', badge: '' },
  { rank: 8, name: 'A. Kowalski', points: 210, races: 2, best_time: '0:52:33', badge: '' },
]

// ──────────────────────────────────────────────────────────────
// initDb — creates tables and seeds if empty
// ──────────────────────────────────────────────────────────────

export async function initDb() {
  // ── Registrations (existing) ──
  await pool.query(`
    CREATE TABLE IF NOT EXISTS registrations (
      id              SERIAL PRIMARY KEY,
      race_id         INTEGER NOT NULL,
      race_name       TEXT    NOT NULL,
      first_name      TEXT    NOT NULL,
      last_name       TEXT    NOT NULL,
      email           TEXT    NOT NULL,
      dob             TEXT,
      phone           TEXT,
      club            TEXT,
      t_shirt         TEXT,
      emergency_name  TEXT,
      emergency_phone TEXT,
      medical         TEXT,
      created_at      TIMESTAMPTZ DEFAULT NOW()
    )
  `)

  // ── Races ──
  await pool.query(`
    CREATE TABLE IF NOT EXISTS races (
      id            SERIAL PRIMARY KEY,
      name          TEXT    NOT NULL,
      date          TEXT,
      date_short    TEXT,
      distance      TEXT,
      location      TEXT,
      elevation     TEXT,
      cutoff        TEXT,
      entry_fee     TEXT,
      status        TEXT    DEFAULT 'open',
      max_entrants  INTEGER DEFAULT 0,
      registered    INTEGER DEFAULT 0,
      description   TEXT,
      terrain       TEXT,
      start_time    TEXT,
      aid_stations  INTEGER DEFAULT 0,
      highlights    JSONB   DEFAULT '[]',
      course_record JSONB,
      gpx_size      TEXT,
      sort_order    INTEGER DEFAULT 0,
      created_at    TIMESTAMPTZ DEFAULT NOW(),
      updated_at    TIMESTAMPTZ DEFAULT NOW()
    )
  `)

  // ── News ──
  await pool.query(`
    CREATE TABLE IF NOT EXISTS news (
      id         SERIAL PRIMARY KEY,
      date       TEXT,
      title      TEXT NOT NULL,
      body       TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `)

  // ── Race results (one row per result-set, entries stored as JSONB) ──
  await pool.query(`
    CREATE TABLE IF NOT EXISTS race_results (
      id         SERIAL PRIMARY KEY,
      race_id    INTEGER,
      race_name  TEXT,
      race_date  TEXT,
      results    JSONB   DEFAULT '[]',
      sort_order INTEGER DEFAULT 0,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `)

  // ── Series standings ──
  await pool.query(`
    CREATE TABLE IF NOT EXISTS standings (
      id         SERIAL PRIMARY KEY,
      rank       INTEGER,
      name       TEXT,
      points     INTEGER,
      races      INTEGER,
      best_time  TEXT,
      badge      TEXT    DEFAULT '',
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `)

  // ── GPX files ──
  await pool.query(`
    CREATE TABLE IF NOT EXISTS gpx_files (
      id           SERIAL PRIMARY KEY,
      race_id      INTEGER UNIQUE,
      race_name    TEXT,
      filename     TEXT,
      content      TEXT,
      size_display TEXT,
      created_at   TIMESTAMPTZ DEFAULT NOW(),
      updated_at   TIMESTAMPTZ DEFAULT NOW()
    )
  `)

  // ── Seed races if empty ──
  const { rows: [rc] } = await pool.query('SELECT COUNT(*)::int AS cnt FROM races')
  if (rc.cnt === 0) {
    for (const r of SEED_RACES) {
      await pool.query(
        `INSERT INTO races
           (id, name, date, date_short, distance, location, elevation, cutoff,
            entry_fee, status, max_entrants, registered, description, terrain,
            start_time, aid_stations, highlights, course_record, gpx_size, sort_order)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)`,
        [r.id, r.name, r.date, r.date_short, r.distance, r.location, r.elevation,
         r.cutoff, r.entry_fee, r.status, r.max_entrants, r.registered, r.description,
         r.terrain, r.start_time, r.aid_stations,
         JSON.stringify(r.highlights), JSON.stringify(r.course_record),
         r.gpx_size, r.sort_order],
      )
    }
    await pool.query(`SELECT setval('races_id_seq', (SELECT MAX(id) FROM races))`)
  }

  // ── Seed news if empty ──
  const { rows: [nc] } = await pool.query('SELECT COUNT(*)::int AS cnt FROM news')
  if (nc.cnt === 0) {
    for (const n of SEED_NEWS) {
      await pool.query(
        `INSERT INTO news (date, title, body) VALUES ($1, $2, $3)`,
        [n.date, n.title, n.body],
      )
    }
  }

  // ── Seed results if empty ──
  const { rows: [resc] } = await pool.query('SELECT COUNT(*)::int AS cnt FROM race_results')
  if (resc.cnt === 0) {
    for (const r of SEED_RESULTS) {
      await pool.query(
        `INSERT INTO race_results (race_id, race_name, race_date, results, sort_order)
         VALUES ($1, $2, $3, $4, $5)`,
        [r.race_id, r.race_name, r.race_date, JSON.stringify(r.results), r.sort_order],
      )
    }
  }

  // ── Seed standings if empty ──
  const { rows: [sc] } = await pool.query('SELECT COUNT(*)::int AS cnt FROM standings')
  if (sc.cnt === 0) {
    for (const s of SEED_STANDINGS) {
      await pool.query(
        `INSERT INTO standings (rank, name, points, races, best_time, badge)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [s.rank, s.name, s.points, s.races, s.best_time, s.badge],
      )
    }
  }

  console.log('Database ready.')
}

export default pool
