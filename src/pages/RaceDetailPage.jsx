import { useState, useEffect, useContext } from 'react'
import { AppCtx } from '../contexts'
import { BEVEL_RAISED, BEVEL_SUNKEN } from '../constants'
import PageHeader from '../components/PageHeader'
import ProgressBar from '../components/ProgressBar'
import Table from '../components/Table'
import Btn from '../components/Btn'

function adjustTime(time, addSeconds) {
  const parts = time.split(':').map(Number)
  let secs = parts[0] * 3600 + parts[1] * 60 + parts[2] + addSeconds
  const h2 = Math.floor(secs / 3600); secs %= 3600
  const m = Math.floor(secs / 60); secs %= 60
  return `${h2}:${String(m).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

function DetailInfo({ race, onNavigate }) {
  const { from } = useContext(AppCtx)
  const pct = Math.round((race.registered / race.maxEntrants) * 100)

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12 }}>
      <div>
        <p style={{ fontSize: 12, fontFamily: 'var(--font)', lineHeight: 1.6, marginBottom: 12 }}>{race.description}</p>
        <div style={{ marginBottom: 10 }}>
          <b style={{ fontSize: 11, fontFamily: 'var(--font)' }}>HIGHLIGHTS</b>
          <ul style={{ marginTop: 4, paddingLeft: 20 }}>
            {race.highlights.map((h, i) => (
              <li key={i} style={{ fontSize: 11, fontFamily: 'var(--font)', marginBottom: 2 }}>{h}</li>
            ))}
          </ul>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
          {[
            { label: 'DISTANCE', val: race.distance },
            { label: 'ELEVATION GAIN', val: race.elevation },
            { label: 'TERRAIN', val: race.terrain },
            { label: 'START TIME', val: race.startTime },
            { label: 'CUTOFF TIME', val: race.cutoff },
            { label: 'AID STATIONS', val: race.aidStations + ' stops' },
            { label: 'ENTRY FEE', val: race.entryFee },
            { label: 'MAX ENTRANTS', val: race.maxEntrants },
            { label: 'REGISTERED', val: race.registered },
          ].map((item, i) => (
            <div key={i} style={{ background: '#fff', boxShadow: BEVEL_SUNKEN, padding: 6 }}>
              <div style={{ fontSize: 9, fontFamily: 'var(--font)', color: '#808080', marginBottom: 2 }}>{item.label}</div>
              <div style={{ fontSize: 13, fontFamily: 'var(--font)', fontWeight: 700 }}>{item.val}</div>
            </div>
          ))}
        </div>
      </div>
      <div>
        <div style={{ background: '#fff', boxShadow: BEVEL_SUNKEN, padding: 8, marginBottom: 8 }}>
          <div style={{ fontSize: 10, fontFamily: 'var(--font)', fontWeight: 700, marginBottom: 4 }}>COURSE RECORD</div>
          <div style={{ fontFamily: '"VT323",monospace', fontSize: 28, color: from }}>{race.courseRecord.time}</div>
          <div style={{ fontSize: 11, fontFamily: 'var(--font)' }}>{race.courseRecord.holder} ({race.courseRecord.year})</div>
        </div>
        <div style={{ marginBottom: 8 }}>
          <div style={{ fontSize: 10, fontFamily: 'var(--font)', marginBottom: 4 }}>CAPACITY: {pct}% full</div>
          <ProgressBar value={race.registered} max={race.maxEntrants} />
        </div>
        {race.status === 'open' && (
          <Btn onClick={() => onNavigate('signup', race.id)} isDefault style={{ width: '100%', marginBottom: 4 }}>
            Register — {race.entryFee}
          </Btn>
        )}
        <Btn onClick={() => onNavigate('gpx', race.id)} style={{ width: '100%' }}>🗺 Download GPX</Btn>
      </div>
    </div>
  )
}

function DetailCourse({ race }) {
  const { from } = useContext(AppCtx)
  const profile = [0, 5, 12, 20, 28, 22, 30, 38, 32, 25, 18, 24, 32, 40, 35, 28, 20, 14, 8, 4, 0]
  const max = Math.max(...profile)
  const h = 80
  const pts = profile.map((v, i) => `${(i / (profile.length - 1)) * 400},${h - (v / max) * (h - 10)}`).join(' ')

  return (
    <div>
      <div style={{ marginBottom: 12 }}>
        <b style={{ fontFamily: 'var(--font)', fontSize: 11 }}>ELEVATION PROFILE</b>
        <div style={{ background: '#fff', boxShadow: BEVEL_SUNKEN, padding: 8, marginTop: 4 }}>
          <svg width="100%" viewBox="0 0 400 90" style={{ display: 'block' }}>
            <defs>
              <linearGradient id="elevGrad" x1={0} y1={0} x2={0} y2={1}>
                <stop offset="0%" stopColor={from} stopOpacity={0.6} />
                <stop offset="100%" stopColor={from} stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <polygon points={`0,${h} ${pts} 400,${h}`} fill="url(#elevGrad)" />
            <polyline points={pts} fill="none" stroke={from} strokeWidth={2} />
            {[0, 1, 2, 3, 4].map(i => (
              <text key={i} x={i * 100} y={88} fontSize={8} fontFamily="var(--font)" fill="#808080">
                {Math.round(i * (parseInt(race.distance) || 10) / 4)}km
              </text>
            ))}
          </svg>
          <div style={{ fontSize: 10, fontFamily: 'var(--font)', color: '#808080', marginTop: 2 }}>
            Total elevation gain: {race.elevation} · Terrain: {race.terrain}
          </div>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        {[
          { km: 'Start', note: 'Race HQ, bag drop, toilets' },
          { km: '25%', note: 'First major climb begins' },
          { km: '50%', note: 'Aid station & timing mat' },
          { km: '75%', note: 'Technical descent — caution' },
          { km: 'Finish', note: 'Medal, food, results board' },
        ].map((pt, i) => (
          <div key={i} style={{ background: '#fff', boxShadow: BEVEL_SUNKEN, padding: '4px 8px', fontSize: 11, fontFamily: 'var(--font)' }}>
            <b>{pt.km}: </b>{pt.note}
          </div>
        ))}
      </div>
    </div>
  )
}

function DetailRules({ race }) {
  const rules = [
    'All entrants must present valid photo ID at registration.',
    'Race number must be visible on the front of your body at all times.',
    'Mandatory kit will be checked before race start. See kit list below.',
    `Cut-off time: ${race.cutoff} from start. Runners past cut-off will be withdrawn.`,
    'Course markings are red/white tape and painted arrows. Stay on marked route.',
    'Littering results in immediate disqualification.',
    'Aid station volunteers have authority to withdraw runners in distress.',
    'Music devices may be used but do not impede your hearing of race officials.',
    'Results are final after 48 hours. Protests must be submitted in writing.',
    'No prize money. Age-category trophies for top 3 in each category.',
  ]
  const kit = [
    'Windproof jacket', 'Emergency foil blanket', 'Whistle', '1L minimum water',
    'First aid kit', 'Mobile phone (charged)', 'Race map (provided)', 'Headlamp (dusk/night races)',
  ]

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12 }}>
      <div>
        <b style={{ fontFamily: 'var(--font)', fontSize: 11 }}>RACE RULES</b>
        <ol style={{ paddingLeft: 20, marginTop: 4 }}>
          {rules.map((r, i) => (
            <li key={i} style={{ fontSize: 11, fontFamily: 'var(--font)', marginBottom: 4, lineHeight: 1.4 }}>{r}</li>
          ))}
        </ol>
      </div>
      <div>
        <div style={{ background: '#FFFF00', boxShadow: BEVEL_RAISED, padding: 8 }}>
          <b style={{ fontFamily: 'var(--font)', fontSize: 11 }}>⚠ MANDATORY KIT</b>
          <ul style={{ paddingLeft: 16, marginTop: 4 }}>
            {kit.map((k, i) => (
              <li key={i} style={{ fontSize: 11, fontFamily: 'var(--font)', marginBottom: 2 }}>{k}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

function DetailRecords({ race }) {
  const { from } = useContext(AppCtx)
  const allRecords = [
    { year: 1997, winner: race.courseRecord.holder, time: race.courseRecord.time, conditions: 'Dry, 14°C' },
    { year: 1996, winner: 'B. Owusu', time: adjustTime(race.courseRecord.time, 180), conditions: 'Wet, 11°C' },
    { year: 1995, winner: 'K. Petrov', time: adjustTime(race.courseRecord.time, 310), conditions: 'Dry, 16°C' },
    { year: 1994, winner: 'A. Kowalski', time: adjustTime(race.courseRecord.time, 480), conditions: 'Muddy, 9°C' },
  ]

  return (
    <div>
      <b style={{ fontFamily: 'var(--font)', fontSize: 11 }}>HISTORICAL COURSE RECORDS</b>
      <div style={{ marginTop: 8 }}>
        <Table
          headers={[{ label: 'Year' }, { label: 'Winner' }, { label: 'Time' }, { label: 'Conditions' }]}
          rows={allRecords.map(r => [r.year, r.winner, r.time, r.conditions])}
        />
      </div>
      <div style={{ marginTop: 12, padding: 8, background: '#fff', boxShadow: BEVEL_SUNKEN }}>
        <div style={{ fontSize: 9, fontFamily: 'var(--font)', color: '#808080' }}>CURRENT COURSE RECORD</div>
        <div style={{ fontFamily: '"VT323",monospace', fontSize: 36, color: from }}>{race.courseRecord.time}</div>
        <div style={{ fontSize: 11, fontFamily: 'var(--font)' }}>Set by {race.courseRecord.holder} in {race.courseRecord.year}</div>
      </div>
    </div>
  )
}

export default function RaceDetailPage({ raceId, onNavigate }) {
  const [race, setRace] = useState(null)
  const [tab, setTab] = useState('info')

  useEffect(() => {
    fetch(`/api/races/${raceId}`)
      .then(r => r.json())
      .then(setRace)
      .catch(() => setRace(null))
  }, [raceId])

  if (!race) return (
    <div style={{ padding: 40, textAlign: 'center', fontFamily: 'var(--font)', fontSize: 11 }}>⏳ Loading...</div>
  )
  const tabs = ['info', 'course', 'rules', 'records']

  return (
    <div style={{ background: '#C0C0C0', minHeight: '100%' }}>
      <PageHeader title={race.name.toUpperCase()} subtitle={`${race.date} · ${race.location}`} />
      <div style={{ padding: 8 }}>
        <div style={{ display: 'flex', gap: 2, marginBottom: 0, borderBottom: '2px solid #808080' }}>
          {tabs.map(t => (
            <div
              key={t}
              style={{
                padding: '4px 14px',
                fontSize: 11,
                fontFamily: 'var(--font)',
                fontWeight: 700,
                cursor: 'default',
                userSelect: 'none',
                textTransform: 'uppercase',
                background: tab === t ? '#C0C0C0' : '#D4D0C8',
                boxShadow: tab === t ? 'inset -1px 0 0 #404040, inset 1px 0 0 #fff, inset 0 1px 0 #fff' : BEVEL_RAISED,
                borderBottom: tab === t ? '2px solid #C0C0C0' : 'none',
                marginBottom: tab === t ? -2 : 0,
                zIndex: tab === t ? 1 : 0,
                position: 'relative',
              }}
              onClick={() => setTab(t)}
            >
              {t}
            </div>
          ))}
        </div>
        <div style={{ background: '#C0C0C0', boxShadow: BEVEL_RAISED, padding: 12 }}>
          {tab === 'info'    && <DetailInfo race={race} onNavigate={onNavigate} />}
          {tab === 'course'  && <DetailCourse race={race} />}
          {tab === 'rules'   && <DetailRules race={race} />}
          {tab === 'records' && <DetailRecords race={race} />}
        </div>
      </div>
    </div>
  )
}
