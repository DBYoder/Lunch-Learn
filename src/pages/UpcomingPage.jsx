import { useState, useEffect, useContext } from 'react'
import { AppCtx } from '../contexts'
import { BEVEL_RAISED, BEVEL_SUNKEN } from '../constants'
import PageHeader from '../components/PageHeader'
import ProgressBar from '../components/ProgressBar'
import Btn from '../components/Btn'

function RaceCard({ race, onNavigate }) {
  const { from, to } = useContext(AppCtx)
  const [hovered, setHovered] = useState(false)
  const pct = Math.round((race.registered / race.maxEntrants) * 100)
  const spotsLeft = race.maxEntrants - race.registered

  return (
    <div
      style={{
        background: '#C0C0C0',
        boxShadow: hovered ? BEVEL_SUNKEN : BEVEL_RAISED,
        padding: 0,
        cursor: 'default',
        border: hovered ? `1px solid ${from}` : '1px solid transparent',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={{ background: race.status === 'open' ? `linear-gradient(to right,${from},${to})` : '#808080', color: '#fff', padding: '6px 10px', display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ fontFamily: '"Press Start 2P",monospace', fontSize: 8, lineHeight: 1.4, minWidth: 36, textAlign: 'center' }}>
          {race.dateShort}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: '"Press Start 2P",monospace', fontSize: 8 }}>{race.name}</div>
          <div style={{ fontFamily: 'var(--font)', fontSize: 11, marginTop: 2 }}>{race.location}</div>
        </div>
        <div style={{ background: race.status === 'open' ? '#00C000' : '#808080', color: '#fff', fontFamily: 'var(--font)', fontSize: 9, fontWeight: 700, padding: '2px 6px' }}>
          {race.status === 'open' ? 'OPEN' : 'COMING SOON'}
        </div>
      </div>

      <div style={{ padding: 10 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2px 12px', fontSize: 11, fontFamily: 'var(--font)', marginBottom: 8 }}>
          {['Distance', 'Elevation', 'Start Time', 'Cutoff', 'Entry Fee', 'Aid Stations'].map((label, i) => {
            const vals = [race.distance, race.elevation, race.startTime, race.cutoff, race.entryFee, race.aidStations + ' stops']
            return (
              <div key={i}>
                <span style={{ color: '#808080' }}>{label}: </span>
                <b>{vals[i]}</b>
              </div>
            )
          })}
        </div>

        <div style={{ marginBottom: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, fontFamily: 'var(--font)', marginBottom: 2 }}>
            <span>Registered: {race.registered}/{race.maxEntrants}</span>
            <span style={{ color: spotsLeft < 30 ? '#FF0000' : '#000' }}>
              {race.status === 'open' ? `${spotsLeft} spots remaining` : 'Registration not yet open'}
            </span>
          </div>
          <ProgressBar value={race.registered} max={race.maxEntrants} />
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          <Btn onClick={() => onNavigate('detail', race.id)} small style={{ flex: 1 }}>View Details</Btn>
          {race.status === 'open' && (
            <Btn onClick={() => onNavigate('signup', race.id)} small isDefault style={{ flex: 1 }}>Register →</Btn>
          )}
          <Btn onClick={() => onNavigate('gpx', race.id)} small style={{ flex: 1 }}>🗺 GPX</Btn>
        </div>
      </div>
    </div>
  )
}

export default function UpcomingPage({ onNavigate }) {
  const [races, setRaces] = useState(null)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    fetch('/api/races').then(r => r.json()).then(setRaces).catch(() => setRaces([]))
  }, [])

  if (!races) return (
    <div style={{ padding: 40, textAlign: 'center', fontFamily: 'var(--font)', fontSize: 11 }}>⏳ Loading...</div>
  )

  const filtered = races.filter(r => filter === 'all' || r.status === filter)

  return (
    <div style={{ background: '#C0C0C0', minHeight: '100%' }}>
      <PageHeader title="UPCOMING RACES — 1998 SEASON" subtitle="Six events across the Millfield region. All abilities welcome." />
      <div style={{ padding: 8 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8, padding: 6, background: '#D4D0C8', boxShadow: BEVEL_RAISED }}>
          <span style={{ fontFamily: 'var(--font)', fontSize: 11, fontWeight: 700 }}>Filter:</span>
          {['all', 'open', 'upcoming'].map(f => (
            <Btn key={f} small onClick={() => setFilter(f)} style={{ boxShadow: filter === f ? BEVEL_SUNKEN : BEVEL_RAISED, minWidth: 60 }}>
              {f === 'all' ? 'All Races' : f === 'open' ? 'Open' : 'Coming Soon'}
            </Btn>
          ))}
          <div style={{ flex: 1 }} />
          <span style={{ fontSize: 11, fontFamily: 'var(--font)' }}>{filtered.length} races shown</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {filtered.map(race => (
            <RaceCard key={race.id} race={race} onNavigate={onNavigate} />
          ))}
        </div>
      </div>
    </div>
  )
}
