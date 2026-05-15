import { useState, useEffect, useContext } from 'react'
import { AppCtx } from '../contexts'
import { BEVEL_RAISED, BEVEL_SUNKEN } from '../constants'
import Panel from '../components/Panel'
import Marquee from '../components/Marquee'
import Blink from '../components/Blink'
import VisitorCounter from '../components/VisitorCounter'
import ProgressBar from '../components/ProgressBar'
import Btn from '../components/Btn'

function NextRacePanel({ race, onNavigate }) {
  const { from } = useContext(AppCtx)
  const [days, setDays] = useState(0)
  const [hours, setHours] = useState(0)
  const [mins, setMins] = useState(0)

  useEffect(() => {
    const target = new Date('1998-05-15T08:00:00')
    const now = new Date()
    const diff = Math.max(0, target - now + (1998 - now.getFullYear()) * 365 * 24 * 3600000)
    setDays(Math.floor(diff / 86400000) % 365)
    setHours(Math.floor(diff / 3600000) % 24)
    setMins(Math.floor(diff / 60000) % 60)
    const id = setInterval(() => setMins(m => {
      if (m > 0) return m - 1
      setHours(h => h > 0 ? h - 1 : 0)
      return 59
    }), 60000)
    return () => clearInterval(id)
  }, [])

  if (!race) return null
  const pct = Math.round((race.registered / race.maxEntrants) * 100)

  return (
    <div style={{ padding: 8 }}>
      <div style={{ fontFamily: '"Press Start 2P",monospace', fontSize: 9, color: from, marginBottom: 8 }}>
        {race.name}
      </div>
      <div style={{ fontSize: 11, fontFamily: 'var(--font)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
        <div>📅 <b>{race.date}</b></div>
        <div>📍 {race.location.split(',')[0]}</div>
        <div>📏 <b>{race.distance}</b></div>
        <div>⛰ {race.elevation}</div>
        <div>🕐 {race.startTime}</div>
        <div>💰 {race.entryFee}</div>
      </div>
      <div style={{ marginTop: 8 }}>
        <div style={{ fontSize: 10, fontFamily: 'var(--font)', marginBottom: 2 }}>
          REGISTERED: {race.registered} / {race.maxEntrants} ({pct}%)
        </div>
        <ProgressBar value={race.registered} max={race.maxEntrants} />
      </div>
      <div style={{ textAlign: 'center', margin: '8px 0', padding: 6, background: '#fff', boxShadow: BEVEL_SUNKEN }}>
        <div style={{ fontSize: 9, fontFamily: 'var(--font)', marginBottom: 4 }}>COUNTDOWN</div>
        <div style={{ fontFamily: '"VT323",monospace', fontSize: 28, color: from, letterSpacing: 2 }}>
          {String(days).padStart(3, '0')}d {String(hours).padStart(2, '0')}h {String(mins).padStart(2, '0')}m
        </div>
      </div>
      <div style={{ display: 'flex', gap: 4 }}>
        <Btn onClick={() => onNavigate('signup')} isDefault style={{ flex: 1 }}>Register Now</Btn>
        <Btn onClick={() => onNavigate('detail', race.id)} style={{ flex: 1 }}>Details</Btn>
      </div>
    </div>
  )
}

export default function HomePage({ onNavigate }) {
  const { from, to, marqueeSpeed } = useContext(AppCtx)
  const [count] = useState(14872 + Math.floor(Math.random() * 50))
  const [newsIdx, setNewsIdx] = useState(0)
  const [races, setRaces]         = useState(null)
  const [news, setNews]           = useState(null)
  const [standings, setStandings] = useState(null)

  useEffect(() => {
    Promise.all([
      fetch('/api/races').then(r => r.json()),
      fetch('/api/news').then(r => r.json()),
      fetch('/api/standings').then(r => r.json()),
    ]).then(([r, n, s]) => { setRaces(r); setNews(n); setStandings(s) })
      .catch(() => { setRaces([]); setNews([]); setStandings([]) })
  }, [])

  useEffect(() => {
    const id = setInterval(() => setNewsIdx(i => news && news.length > 0 ? (i + 1) % news.length : 0), 4000)
    return () => clearInterval(id)
  }, [news && news.length])

  if (!races || !news || !standings) return (
    <div style={{ padding: 40, textAlign: 'center', fontFamily: 'var(--font)', fontSize: 11 }}>⏳ Loading...</div>
  )

  const nextRace = races.find(r => r.status === 'open')

  return (
    <div style={{ background: '#C0C0C0', minHeight: '100%' }}>
      {/* Header marquee */}
      <div style={{ background: `linear-gradient(to right,${from},${to},${from})`, backgroundSize: '200% 100%', animation: 'gradshift 4s linear infinite', padding: '12px 16px', textAlign: 'center' }}>
        <div style={{ fontFamily: '"Press Start 2P",monospace', fontSize: 14, color: '#FFFF00', marginBottom: 4, lineHeight: 1.4, textShadow: '2px 2px 0 #000' }}>
          🏃 TRAILBLAZE '98 RUNNING SERIES
        </div>
        <div style={{ fontFamily: '"VT323",monospace', fontSize: 20, color: '#fff' }}>
          MILLFIELD TRAIL RUNNING ASSOCIATION — EST. 1994
        </div>
        <div style={{ marginTop: 8 }}>
          <Marquee speed={marqueeSpeed}>
            <span style={{ fontFamily: '"VT323",monospace', fontSize: 18, color: '#00FF00', letterSpacing: 2 }}>
              ★ SPRING THAW 5K — MAY 15 ★ RIDGE RUNNER 10K — JUN 7 ★ FOREST HALF — JUL 19 ★ MOUNTAIN ULTRA 50K — AUG 30 ★ AUTUMN CLASSIC MARATHON — OCT 11 ★ WINTER WARRIOR 10K — DEC 5 ★
            </span>
          </Marquee>
        </div>
      </div>

      {/* 3-column grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 0, padding: 8, alignItems: 'start' }}>

        {/* LEFT: Welcome + News */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Panel title="📢 WELCOME">
            <div style={{ padding: 8, fontSize: 11, fontFamily: 'var(--font)', lineHeight: 1.5 }}>
              <p>Welcome to the official website of the <b>TrailBlaze '98 Running Series</b>. Six races. One season. Your best year yet.</p>
              <br />
              <p>This site contains race schedules, live registration, course records, GPX downloads, and full results for all <b>1997 and 1998</b> events.</p>
              <br />
              <div style={{ textAlign: 'center', padding: 8, background: '#fff', boxShadow: BEVEL_SUNKEN }}>
                <div style={{ fontSize: 10, fontFamily: 'var(--font)', marginBottom: 4 }}>VISITORS SINCE 28 MAR 1998</div>
                <VisitorCounter count={count} />
              </div>
              <br />
              <p style={{ textAlign: 'center', color: '#FF0000' }}>
                <Blink>★ NEW ★</Blink>{' '}
                <a href="#" onClick={e => { e.preventDefault(); onNavigate('upcoming') }} style={{ color: '#0000FF' }}>
                  Mountain Ultra now UTMB qualifying!
                </a>
              </p>
            </div>
          </Panel>

          <Panel title="📰 LATEST NEWS">
            <div>
              {news.map((n, i) => (
                <div
                  key={i}
                  style={{
                    padding: '6px 8px',
                    borderBottom: '1px solid #808080',
                    cursor: 'default',
                    background: i === newsIdx ? from : 'transparent',
                    color: i === newsIdx ? '#fff' : '#000',
                    transition: 'background 0.2s steps(1)',
                  }}
                >
                  <div style={{ fontSize: 9, fontFamily: 'var(--font)', opacity: 0.7 }}>{n.date}</div>
                  <div style={{ fontSize: 11, fontFamily: 'var(--font)', fontWeight: 700, marginTop: 2 }}>{n.title}</div>
                  {i === newsIdx && <div style={{ fontSize: 11, fontFamily: 'var(--font)', marginTop: 4 }}>{n.body}</div>}
                </div>
              ))}
            </div>
          </Panel>
        </div>

        {/* MIDDLE: Next Race + Standings */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Panel title="⏱ NEXT RACE">
            <NextRacePanel race={nextRace} onNavigate={onNavigate} />
          </Panel>

          <Panel title="🏆 SERIES STANDINGS 1997">
            <div>
              <table style={{ width: '100%', fontSize: 11, fontFamily: 'var(--font)', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#D4D0C8' }}>
                    {['#', 'Name', 'Pts', 'Races'].map(h => (
                      <th key={h} style={{ padding: '3px 6px', textAlign: 'left', fontWeight: 700, boxShadow: BEVEL_RAISED }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {standings.slice(0, 5).map((r, i) => (
                    <tr key={i} style={{ background: i % 2 === 0 ? '#fff' : '#f0f0f0' }}>
                      <td style={{ padding: '2px 6px' }}>{r.badge || r.rank}</td>
                      <td style={{ padding: '2px 6px', fontWeight: 700 }}>{r.name}</td>
                      <td style={{ padding: '2px 6px' }}>{r.points}</td>
                      <td style={{ padding: '2px 6px' }}>{r.races}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ padding: '4px 8px', textAlign: 'right' }}>
                <a href="#" onClick={e => { e.preventDefault(); onNavigate('results') }} style={{ fontSize: 11, color: '#0000FF' }}>
                  Full standings →
                </a>
              </div>
            </div>
          </Panel>
        </div>

        {/* RIGHT: Calendar + Quick Links */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Panel title="📅 1998 RACE CALENDAR">
            <div style={{ padding: 4 }}>
              {races.map((r, i) => (
                <div
                  key={i}
                  style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '4px 4px', borderBottom: '1px solid #D4D0C8', cursor: 'default' }}
                  onClick={() => onNavigate('detail', r.id)}
                  onMouseEnter={e => { e.currentTarget.style.background = from; e.currentTarget.style.color = '#fff' }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#000' }}
                >
                  <div style={{ fontFamily: '"Press Start 2P",monospace', fontSize: 7, background: r.status === 'open' ? from : '#808080', color: '#fff', padding: '3px 4px', lineHeight: 1.3, minWidth: 28, textAlign: 'center', flexShrink: 0 }}>
                    {r.dateShort}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 11, fontFamily: 'var(--font)', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.name}</div>
                    <div style={{ fontSize: 10, fontFamily: 'var(--font)' }}>{r.distance} · {r.location.split(',')[0]}</div>
                  </div>
                  {r.status === 'open'
                    ? <span style={{ fontSize: 9, color: '#00C000', fontFamily: 'var(--font)', fontWeight: 700 }}>OPEN</span>
                    : <span style={{ fontSize: 9, color: '#808080', fontFamily: 'var(--font)' }}>SOON</span>
                  }
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="🔗 QUICK LINKS">
            <div style={{ padding: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {[
                { label: '🏃 Register for a race', page: 'signup' },
                { label: '🏆 View results', page: 'results' },
                { label: '🗺 Download GPX files', page: 'gpx' },
                { label: '📋 Race details', page: 'detail', id: 1 },
              ].map((lnk, i) => (
                <Btn key={i} style={{ width: '100%', textAlign: 'left', padding: '4px 8px' }} onClick={() => onNavigate(lnk.page, lnk.id)}>
                  {lnk.label}
                </Btn>
              ))}
            </div>
          </Panel>
        </div>
      </div>

      {/* Footer */}
      <div style={{ background: from, color: '#fff', textAlign: 'center', padding: '6px', fontFamily: 'var(--font)', fontSize: 10 }}>
        TrailBlaze '98 Running Series · Millfield Trail Running Association ·{' '}
        <a href="mailto:webmaster@trailblaze98.net" style={{ color: '#88AAFF' }}>webmaster@trailblaze98.net</a>
        {' '}· Best viewed in Internet Explorer 4.0 at 800×600
      </div>
    </div>
  )
}
