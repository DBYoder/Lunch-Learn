import pg from 'pg'
const { Pool } = pg

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
})

export async function initDb() {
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
  console.log('Database ready.')
}

export default pool
