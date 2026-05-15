import { useState } from 'react'
import { BEVEL_RAISED, BEVEL_SUNKEN } from '../constants'
import Panel from './Panel'
import Btn from './Btn'

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const TABS = [
  { id: 'news',          label: '📰 News' },
  { id: 'races',         label: '🏁 Races' },
  { id: 'registrations', label: '📋 Registrations' },
  { id: 'results',       label: '🏆 Results' },
  { id: 'standings',     label: '📊 Standings' },
  { id: 'gpx',           label: '🗺 GPX' },
]

// ---------------------------------------------------------------------------
// Style helpers
// ---------------------------------------------------------------------------

const inputStyle = {
  fontFamily: 'var(--font)', fontSize: 11,
  border: 'none', boxShadow: BEVEL_SUNKEN,
  padding: '2px 6px', height: 22, borderRadius: 0,
  background: '#fff', width: '100%',
}

const textareaStyle = {
  fontFamily: 'var(--font)', fontSize: 11,
  border: 'none', boxShadow: BEVEL_SUNKEN,
  padding: 4, borderRadius: 0, background: '#fff',
  resize: 'vertical', width: '100%',
}

const selectStyle = {
  fontFamily: 'var(--font)', fontSize: 11,
  border: 'none', boxShadow: BEVEL_SUNKEN,
  padding: '2px 4px', borderRadius: 0, background: '#fff',
}

const thStyle = {
  padding: '3px 8px', textAlign: 'left',
  fontWeight: 700, boxShadow: BEVEL_RAISED, whiteSpace: 'nowrap',
  fontSize: 10, fontFamily: 'var(--font)',
}

const tdStyle = {
  padding: '2px 8px', fontSize: 10, fontFamily: 'var(--font)',
}

const labelStyle = {
  fontFamily: 'var(--font)', fontSize: 10, fontWeight: 700,
  display: 'block', marginBottom: 2,
}

const fieldWrap = { marginBottom: 6 }

// ---------------------------------------------------------------------------
// Small reusable sub-components
// ---------------------------------------------------------------------------

function FieldRow({ label, children }) {
  return (
    <div style={fieldWrap}>
      <label style={labelStyle}>{label}</label>
      {children}
    </div>
  )
}

function ActionBar({ left, right }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '4px 8px', borderBottom: '1px solid #808080', flexShrink: 0,
    }}>
      <div style={{ display: 'flex', gap: 4 }}>{left}</div>
      <div style={{ display: 'flex', gap: 4 }}>{right}</div>
    </div>
  )
}

function LoadingRow({ cols }) {
  return (
    <tr>
      <td colSpan={cols} style={{ ...tdStyle, textAlign: 'center', color: '#808080', padding: 12 }}>
        Loading…
      </td>
    </tr>
  )
}

function EmptyRow({ cols, message }) {
  return (
    <tr>
      <td colSpan={cols} style={{ ...tdStyle, textAlign: 'center', color: '#808080', padding: 12 }}>
        {message}
      </td>
    </tr>
  )
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function AdminPanel({ onClose }) {
  // Auth state
  const [token,   setToken]   = useState('')
  const [authed,  setAuthed]  = useState(false)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)

  // Tab state
  const [tab, setTab] = useState('registrations')

  // Per-tab data
  const [newsItems,  setNewsItems]  = useState([])
  const [races,      setRaces]      = useState([])
  const [regs,       setRegs]       = useState([])
  const [results,    setResults]    = useState([])
  const [standings,  setStandings]  = useState([])
  const [gpxStatus,  setGpxStatus]  = useState({})

  // Edit state
  const [editId,   setEditId]   = useState(null)   // null | 'new' | id
  const [editMode, setEditMode] = useState(null)   // 'news'|'race'|'results'|'gpx'
  const [formData, setFormData] = useState({})

  // UI state
  const [saving,     setSaving]     = useState(false)
  const [statusMsg,  setStatusMsg]  = useState(null)
  const [loadingTab, setLoadingTab] = useState(false)

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------

  const authHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }

  const showStatus = (type, text) => {
    setStatusMsg({ type, text })
    setTimeout(() => setStatusMsg(null), 3000)
  }

  const adminFetch = (url) =>
    fetch(url, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json())

  const patchForm = (key, value) => setFormData(f => ({ ...f, [key]: value }))

  const clearEdit = () => { setEditId(null); setEditMode(null); setFormData({}) }

  // ---------------------------------------------------------------------------
  // Tab switching
  // ---------------------------------------------------------------------------

  const switchTab = async (t) => {
    setTab(t)
    setEditId(null)
    setEditMode(null)
    setFormData({})
    setLoadingTab(true)
    try {
      if (t === 'news')          setNewsItems(await fetch('/api/news').then(r => r.json()))
      if (t === 'races')         setRaces(await fetch('/api/races').then(r => r.json()))
      if (t === 'registrations') setRegs(await adminFetch('/api/registrations'))
      if (t === 'results')       setResults(await fetch('/api/results').then(r => r.json()))
      if (t === 'standings')     setStandings(await fetch('/api/standings').then(r => r.json()))
      if (t === 'gpx') {
        const raceList = await fetch('/api/races').then(r => r.json())
        setRaces(raceList)
        const statuses = {}
        await Promise.all(raceList.map(r =>
          fetch(`/api/gpx/${r.id}`)
            .then(res => res.ok ? res.json() : null)
            .then(data => {
              if (data) statuses[r.id] = { filename: data.filename, sizeDisplay: data.sizeDisplay }
            })
        ))
        setGpxStatus(statuses)
      }
    } catch { /* silent */ }
    setLoadingTab(false)
  }

  // ---------------------------------------------------------------------------
  // Login / auth
  // ---------------------------------------------------------------------------

  const fetchRegs = async (t) => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/registrations', { headers: { Authorization: `Bearer ${t}` } })
      if (res.status === 401) { setError('Invalid admin token.'); return }
      if (!res.ok) throw new Error('Server error')
      const data = await res.json()
      setRegs(data)
      setAuthed(true)
      await switchTab('registrations')
    } catch {
      setError('Could not connect to server. Is it running?')
    } finally {
      setLoading(false)
    }
  }

  // ---------------------------------------------------------------------------
  // News CRUD
  // ---------------------------------------------------------------------------

  const openNewNews = () => {
    setEditId('new')
    setEditMode('news')
    setFormData({ date: '', title: '', body: '' })
  }

  const openEditNews = (item) => {
    setEditId(item.id)
    setEditMode('news')
    setFormData({ date: item.date || '', title: item.title || '', body: item.body || '' })
  }

  const saveNews = async () => {
    setSaving(true)
    const url    = editId === 'new' ? '/api/admin/news' : `/api/admin/news/${editId}`
    const method = editId === 'new' ? 'POST' : 'PUT'
    try {
      const res = await fetch(url, { method, headers: authHeaders, body: JSON.stringify(formData) })
      if (!res.ok) throw new Error()
      setNewsItems(await fetch('/api/news').then(r => r.json()))
      clearEdit()
      showStatus('ok', 'News item saved.')
    } catch { showStatus('err', 'Save failed.') }
    setSaving(false)
  }

  const deleteNews = async (id) => {
    if (!window.confirm('Delete this news item?')) return
    try {
      await fetch(`/api/admin/news/${id}`, { method: 'DELETE', headers: authHeaders })
      setNewsItems(await fetch('/api/news').then(r => r.json()))
      showStatus('ok', 'Deleted.')
    } catch { showStatus('err', 'Delete failed.') }
  }

  // ---------------------------------------------------------------------------
  // Races CRUD
  // ---------------------------------------------------------------------------

  const openNewRace = () => {
    setEditId('new')
    setEditMode('race')
    setFormData({
      name: '', date: '', dateShort: '', distance: '', location: '',
      elevation: '', terrain: '', startTime: '', cutoff: '', entryFee: '',
      status: 'upcoming', maxEntrants: '', registered: '', aidStations: '',
      gpxSize: '', description: '', highlights: '', crTime: '', crHolder: '', crYear: '',
    })
  }

  const openEditRace = (race) => {
    setEditId(race.id)
    setEditMode('race')
    setFormData({
      name:        race.name        || '',
      date:        race.date        || '',
      dateShort:   race.dateShort   || '',
      distance:    race.distance    || '',
      location:    race.location    || '',
      elevation:   race.elevation   || '',
      terrain:     race.terrain     || '',
      startTime:   race.startTime   || '',
      cutoff:      race.cutoff      || '',
      entryFee:    race.entryFee    || '',
      status:      race.status      || 'upcoming',
      maxEntrants: race.maxEntrants != null ? String(race.maxEntrants) : '',
      registered:  race.registered  != null ? String(race.registered)  : '',
      aidStations: race.aidStations != null ? String(race.aidStations) : '',
      gpxSize:     race.gpxSize     || '',
      description: race.description || '',
      highlights:  Array.isArray(race.highlights) ? race.highlights.join(', ') : (race.highlights || ''),
      crTime:      race.courseRecord?.time   || '',
      crHolder:    race.courseRecord?.holder || '',
      crYear:      race.courseRecord?.year   != null ? String(race.courseRecord.year) : '',
    })
  }

  const saveRace = async () => {
    setSaving(true)
    const url    = editId === 'new' ? '/api/admin/races' : `/api/admin/races/${editId}`
    const method = editId === 'new' ? 'POST' : 'PUT'
    try {
      const res = await fetch(url, {
        method, headers: authHeaders,
        body: JSON.stringify({
          ...formData,
          courseRecord: {
            time:   formData.crTime,
            holder: formData.crHolder,
            year:   parseInt(formData.crYear) || 0,
          },
        }),
      })
      if (!res.ok) throw new Error()
      setRaces(await fetch('/api/races').then(r => r.json()))
      clearEdit()
      showStatus('ok', 'Race saved.')
    } catch { showStatus('err', 'Save failed.') }
    setSaving(false)
  }

  const deleteRace = async (id) => {
    if (!window.confirm('Delete this race? This cannot be undone.')) return
    try {
      await fetch(`/api/admin/races/${id}`, { method: 'DELETE', headers: authHeaders })
      setRaces(await fetch('/api/races').then(r => r.json()))
      showStatus('ok', 'Race deleted.')
    } catch { showStatus('err', 'Delete failed.') }
  }

  // ---------------------------------------------------------------------------
  // Results CRUD
  // ---------------------------------------------------------------------------

  const openNewResult = () => {
    setEditId('new')
    setEditMode('results')
    setFormData({
      raceName: '', raceDate: '',
      results: [{ place: '', name: '', bib: '', time: '', pace: '', cat: '', catPlace: '' }],
    })
  }

  const openEditResult = (item) => {
    setEditId(item.id)
    setEditMode('results')
    setFormData({
      raceName: item.raceName || '',
      raceDate: item.raceDate || '',
      results:  Array.isArray(item.results) && item.results.length > 0
        ? item.results.map(r => ({
            place:    r.place    != null ? String(r.place)    : '',
            name:     r.name     || '',
            bib:      r.bib      != null ? String(r.bib)      : '',
            time:     r.time     || '',
            pace:     r.pace     || '',
            cat:      r.cat      || '',
            catPlace: r.catPlace != null ? String(r.catPlace) : '',
          }))
        : [{ place: '', name: '', bib: '', time: '', pace: '', cat: '', catPlace: '' }],
    })
  }

  const saveResults = async () => {
    setSaving(true)
    const url    = editId === 'new' ? '/api/admin/results' : `/api/admin/results/${editId}`
    const method = editId === 'new' ? 'POST' : 'PUT'
    try {
      const res = await fetch(url, {
        method, headers: authHeaders,
        body: JSON.stringify({
          raceId:   null,
          raceName: formData.raceName,
          raceDate: formData.raceDate,
          results:  formData.results,
        }),
      })
      if (!res.ok) throw new Error()
      setResults(await fetch('/api/results').then(r => r.json()))
      clearEdit()
      showStatus('ok', 'Results saved.')
    } catch { showStatus('err', 'Save failed.') }
    setSaving(false)
  }

  const deleteResult = async (id) => {
    if (!window.confirm('Delete this result set?')) return
    try {
      await fetch(`/api/admin/results/${id}`, { method: 'DELETE', headers: authHeaders })
      setResults(await fetch('/api/results').then(r => r.json()))
      showStatus('ok', 'Deleted.')
    } catch { showStatus('err', 'Delete failed.') }
  }

  const patchResultRow = (idx, key, value) => {
    const rows = [...(formData.results || [])]
    rows[idx] = { ...rows[idx], [key]: value }
    patchForm('results', rows)
  }

  const addResultRow = () => {
    patchForm('results', [
      ...(formData.results || []),
      { place: '', name: '', bib: '', time: '', pace: '', cat: '', catPlace: '' },
    ])
  }

  const removeResultRow = (idx) => {
    const rows = (formData.results || []).filter((_, i) => i !== idx)
    patchForm('results', rows)
  }

  // ---------------------------------------------------------------------------
  // Standings
  // ---------------------------------------------------------------------------

  const saveStandings = async () => {
    setSaving(true)
    try {
      await fetch('/api/admin/standings', {
        method: 'PUT', headers: authHeaders,
        body: JSON.stringify(standings.map(s => ({
          rank:     parseInt(s.rank)   || 0,
          badge:    s.badge            || '',
          name:     s.name             || '',
          points:   parseInt(s.points) || 0,
          races:    parseInt(s.races)  || 0,
          bestTime: s.bestTime         || '',
        }))),
      })
      showStatus('ok', 'Standings saved.')
    } catch { showStatus('err', 'Save failed.') }
    setSaving(false)
  }

  const patchStandingRow = (idx, key, value) => {
    const rows = [...standings]
    rows[idx] = { ...rows[idx], [key]: value }
    setStandings(rows)
  }

  const addStandingRow = () => {
    setStandings([...standings, { rank: standings.length + 1, badge: '', name: '', points: '', races: '', bestTime: '' }])
  }

  const removeStandingRow = (idx) => {
    setStandings(standings.filter((_, i) => i !== idx))
  }

  // ---------------------------------------------------------------------------
  // GPX
  // ---------------------------------------------------------------------------

  const openGpxUpload = (race) => {
    setEditId(race.id)
    setEditMode('gpx')
    const existing = gpxStatus[race.id]
    setFormData({
      raceName:    race.name,
      filename:    existing?.filename    || '',
      sizeDisplay: existing?.sizeDisplay || '',
      content:     '',
    })
  }

  const saveGpx = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/admin/gpx', {
        method: 'POST', headers: authHeaders,
        body: JSON.stringify({
          raceId:      editId,
          raceName:    formData.raceName,
          filename:    formData.filename,
          content:     formData.content,
          sizeDisplay: formData.sizeDisplay,
        }),
      })
      if (!res.ok) throw new Error()
      // Refresh gpx status
      const raceList = races.length ? races : await fetch('/api/races').then(r => r.json())
      const statuses = { ...gpxStatus }
      const data = await fetch(`/api/gpx/${editId}`).then(r => r.ok ? r.json() : null)
      if (data) statuses[editId] = { filename: data.filename, sizeDisplay: data.sizeDisplay }
      setGpxStatus(statuses)
      clearEdit()
      showStatus('ok', 'GPX saved.')
    } catch { showStatus('err', 'Save failed.') }
    setSaving(false)
  }

  const deleteGpx = async (raceId) => {
    if (!window.confirm('Delete GPX file for this race?')) return
    try {
      await fetch(`/api/admin/gpx/${raceId}`, { method: 'DELETE', headers: authHeaders })
      const statuses = { ...gpxStatus }
      delete statuses[raceId]
      setGpxStatus(statuses)
      showStatus('ok', 'GPX deleted.')
    } catch { showStatus('err', 'Delete failed.') }
  }

  // ---------------------------------------------------------------------------
  // Status badge helper for races
  // ---------------------------------------------------------------------------

  const statusBadge = (status) => {
    const colors = {
      open:     { background: '#006400', color: '#fff' },
      upcoming: { background: '#808080', color: '#fff' },
      closed:   { background: '#8B0000', color: '#fff' },
    }
    const s = colors[status] || colors.upcoming
    return (
      <span style={{
        ...s, fontFamily: 'var(--font)', fontSize: 9, fontWeight: 700,
        padding: '1px 5px', display: 'inline-block',
      }}>
        {(status || 'upcoming').toUpperCase()}
      </span>
    )
  }

  // ---------------------------------------------------------------------------
  // Render: Login screen
  // ---------------------------------------------------------------------------

  const renderLogin = () => (
    <div style={{ overflow: 'auto', flex: 1, padding: 12 }}>
      <Panel title="🔑 ADMIN LOGIN">
        <div style={{ padding: 12 }}>
          <div style={{ fontFamily: 'var(--font)', fontSize: 11, marginBottom: 10, lineHeight: 1.5 }}>
            Enter the <b>ADMIN_TOKEN</b> you set in Railway's environment variables:
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type="password"
              value={token}
              onChange={e => setToken(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && fetchRegs(token)}
              style={{ ...inputStyle, flex: 1 }}
              placeholder="paste token here"
              autoFocus
            />
            <Btn isDefault onClick={() => fetchRegs(token)} disabled={loading || !token}>
              {loading ? 'Loading...' : 'Sign In'}
            </Btn>
          </div>
          {error && (
            <div style={{ color: '#FF0000', fontFamily: 'var(--font)', fontSize: 11, marginTop: 8 }}>
              ⚠ {error}
            </div>
          )}
        </div>
      </Panel>
    </div>
  )

  // ---------------------------------------------------------------------------
  // Render: Tab strip
  // ---------------------------------------------------------------------------

  const renderTabStrip = () => (
    <div style={{ display: 'flex', borderBottom: '2px solid #808080', flexShrink: 0 }}>
      {TABS.map(t => (
        <div
          key={t.id}
          onClick={() => switchTab(t.id)}
          style={{
            padding: '4px 12px',
            fontSize: 10,
            fontFamily: 'var(--font)',
            fontWeight: 700,
            cursor: 'default',
            background: tab === t.id ? '#C0C0C0' : '#D4D0C8',
            borderBottom: tab === t.id ? '2px solid #C0C0C0' : 'none',
            marginBottom: tab === t.id ? -2 : 0,
            boxShadow: tab === t.id
              ? 'inset -1px 0 0 #404040, inset 1px 0 0 #fff, inset 0 1px 0 #fff'
              : BEVEL_RAISED,
            userSelect: 'none',
            zIndex: tab === t.id ? 1 : 0,
            position: 'relative',
          }}
        >
          {t.label}
        </div>
      ))}
    </div>
  )

  // ---------------------------------------------------------------------------
  // Render: Status bar
  // ---------------------------------------------------------------------------

  const renderStatusBar = () =>
    statusMsg ? (
      <div style={{
        padding: '3px 8px', fontSize: 10, fontFamily: 'var(--font)',
        background: statusMsg.type === 'ok' ? '#00C000' : '#FF0000',
        color: '#fff', flexShrink: 0,
      }}>
        {statusMsg.type === 'ok' ? '✓' : '⚠'} {statusMsg.text}
      </div>
    ) : null

  // ---------------------------------------------------------------------------
  // Render: News tab
  // ---------------------------------------------------------------------------

  const renderNewsForm = () => (
    <div style={{ padding: 10, overflowY: 'auto', flex: 1 }}>
      <div style={{
        fontFamily: 'var(--font)', fontSize: 11, fontWeight: 700, marginBottom: 8,
        borderBottom: '1px solid #808080', paddingBottom: 4,
      }}>
        {editId === 'new' ? '+ Add News Item' : 'Edit News Item'}
      </div>
      <FieldRow label="Date">
        <input style={inputStyle} value={formData.date || ''} onChange={e => patchForm('date', e.target.value)} placeholder="e.g. May 1, 2026" />
      </FieldRow>
      <FieldRow label="Title *">
        <input style={inputStyle} value={formData.title || ''} onChange={e => patchForm('title', e.target.value)} placeholder="News headline" />
      </FieldRow>
      <FieldRow label="Body">
        <textarea style={{ ...textareaStyle, height: 80 }} rows={4} value={formData.body || ''} onChange={e => patchForm('body', e.target.value)} placeholder="News body text..." />
      </FieldRow>
      <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
        <Btn isDefault onClick={saveNews} disabled={saving || !formData.title}>
          {saving ? 'Saving…' : 'Save'}
        </Btn>
        <Btn onClick={clearEdit}>Cancel</Btn>
      </div>
    </div>
  )

  const renderNewsList = () => (
    <>
      <ActionBar
        left={<Btn small onClick={() => switchTab('news')} disabled={loadingTab}>⟳ Refresh</Btn>}
        right={<Btn small onClick={openNewNews}>+ Add Item</Btn>}
      />
      <div style={{ overflowY: 'auto', flex: 1 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 10, fontFamily: 'var(--font)' }}>
          <thead>
            <tr style={{ background: '#D4D0C8' }}>
              {['Date', 'Title', 'Body', 'Actions'].map(h => (
                <th key={h} style={thStyle}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loadingTab ? (
              <LoadingRow cols={4} />
            ) : newsItems.length === 0 ? (
              <EmptyRow cols={4} message="No news items yet." />
            ) : newsItems.map((item, i) => (
              <tr key={item.id} style={{ background: i % 2 === 0 ? '#fff' : '#f0f0f0' }}>
                <td style={{ ...tdStyle, whiteSpace: 'nowrap', color: '#808080' }}>{item.date}</td>
                <td style={{ ...tdStyle, fontWeight: 700 }}>{item.title}</td>
                <td style={{ ...tdStyle, color: '#555' }}>
                  {(item.body || '').length > 60 ? (item.body || '').slice(0, 60) + '…' : item.body}
                </td>
                <td style={{ ...tdStyle, whiteSpace: 'nowrap' }}>
                  <span style={{ display: 'inline-flex', gap: 4 }}>
                    <Btn small onClick={() => openEditNews(item)}>Edit</Btn>
                    <Btn small onClick={() => deleteNews(item.id)}>Delete</Btn>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )

  const renderNewsTab = () => (
    editMode === 'news' ? renderNewsForm() : renderNewsList()
  )

  // ---------------------------------------------------------------------------
  // Render: Races tab
  // ---------------------------------------------------------------------------

  const renderRaceForm = () => {
    const f = formData
    const inp = (key, placeholder) => (
      <input style={inputStyle} value={f[key] || ''} onChange={e => patchForm(key, e.target.value)} placeholder={placeholder} />
    )
    const grid2 = (children) => (
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 12px' }}>
        {children}
      </div>
    )
    return (
      <div style={{ padding: 10, overflowY: 'auto', flex: 1 }}>
        <div style={{
          fontFamily: 'var(--font)', fontSize: 11, fontWeight: 700, marginBottom: 8,
          borderBottom: '1px solid #808080', paddingBottom: 4,
        }}>
          {editId === 'new' ? '+ Add Race' : 'Edit Race'}
        </div>

        <FieldRow label="Name *">{inp('name', 'Race name')}</FieldRow>

        {grid2(<>
          <FieldRow label="Date">{inp('date', 'e.g. May 15, 2026')}</FieldRow>
          <FieldRow label="Date Short">{inp('dateShort', 'e.g. 15 MAY')}</FieldRow>
          <FieldRow label="Distance">{inp('distance', 'e.g. 5K')}</FieldRow>
          <FieldRow label="Location">{inp('location', 'City, State')}</FieldRow>
          <FieldRow label="Elevation">{inp('elevation', 'e.g. 800 ft')}</FieldRow>
          <FieldRow label="Terrain">{inp('terrain', 'e.g. Trail')}</FieldRow>
          <FieldRow label="Start Time">{inp('startTime', 'e.g. 8:00 AM')}</FieldRow>
          <FieldRow label="Cutoff">{inp('cutoff', 'e.g. 3 hrs')}</FieldRow>
          <FieldRow label="Entry Fee">{inp('entryFee', 'e.g. $35')}</FieldRow>
          <FieldRow label="Status">
            <select style={selectStyle} value={f.status || 'upcoming'} onChange={e => patchForm('status', e.target.value)}>
              <option value="open">Open</option>
              <option value="upcoming">Upcoming</option>
              <option value="closed">Closed</option>
            </select>
          </FieldRow>
          <FieldRow label="Max Entrants">{inp('maxEntrants', '100')}</FieldRow>
          <FieldRow label="Registered">{inp('registered', '0')}</FieldRow>
          <FieldRow label="Aid Stations">{inp('aidStations', '3')}</FieldRow>
          <FieldRow label="GPX Size">{inp('gpxSize', 'e.g. 42 KB')}</FieldRow>
        </>)}

        <FieldRow label="Description">
          <textarea style={{ ...textareaStyle, height: 60 }} rows={3} value={f.description || ''} onChange={e => patchForm('description', e.target.value)} />
        </FieldRow>
        <FieldRow label="Highlights (comma-separated)">
          <textarea style={{ ...textareaStyle, height: 42 }} rows={2} value={f.highlights || ''} onChange={e => patchForm('highlights', e.target.value)} placeholder="Scenic views, Single track, Aid at mile 2" />
        </FieldRow>

        <div style={{
          fontFamily: 'var(--font)', fontSize: 10, fontWeight: 700,
          margin: '8px 0 4px', borderBottom: '1px solid #ccc', paddingBottom: 2,
        }}>
          Course Record
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0 12px' }}>
          <FieldRow label="Time">{inp('crTime', 'e.g. 24:15')}</FieldRow>
          <FieldRow label="Holder">{inp('crHolder', 'Runner name')}</FieldRow>
          <FieldRow label="Year">{inp('crYear', 'e.g. 2024')}</FieldRow>
        </div>

        <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
          <Btn isDefault onClick={saveRace} disabled={saving || !f.name}>
            {saving ? 'Saving…' : 'Save'}
          </Btn>
          <Btn onClick={clearEdit}>Cancel</Btn>
        </div>
      </div>
    )
  }

  const renderRacesList = () => (
    <>
      <ActionBar
        left={<Btn small onClick={() => switchTab('races')} disabled={loadingTab}>⟳ Refresh</Btn>}
        right={<Btn small onClick={openNewRace}>+ Add Race</Btn>}
      />
      <div style={{ overflowY: 'auto', flex: 1 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 10, fontFamily: 'var(--font)' }}>
          <thead>
            <tr style={{ background: '#D4D0C8' }}>
              {['Name', 'Date', 'Distance', 'Status', 'Reg/Max', 'Actions'].map(h => (
                <th key={h} style={thStyle}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loadingTab ? (
              <LoadingRow cols={6} />
            ) : races.length === 0 ? (
              <EmptyRow cols={6} message="No races yet." />
            ) : races.map((race, i) => (
              <tr key={race.id} style={{ background: i % 2 === 0 ? '#fff' : '#f0f0f0' }}>
                <td style={{ ...tdStyle, fontWeight: 700 }}>{race.name}</td>
                <td style={{ ...tdStyle, whiteSpace: 'nowrap' }}>{race.date}</td>
                <td style={tdStyle}>{race.distance}</td>
                <td style={tdStyle}>{statusBadge(race.status)}</td>
                <td style={{ ...tdStyle, textAlign: 'center' }}>
                  {race.registered ?? 0}/{race.maxEntrants ?? '?'}
                </td>
                <td style={{ ...tdStyle, whiteSpace: 'nowrap' }}>
                  <span style={{ display: 'inline-flex', gap: 4 }}>
                    <Btn small onClick={() => openEditRace(race)}>Edit</Btn>
                    <Btn small onClick={() => deleteRace(race.id)}>Delete</Btn>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )

  const renderRacesTab = () => (
    editMode === 'race' ? renderRaceForm() : renderRacesList()
  )

  // ---------------------------------------------------------------------------
  // Render: Registrations tab
  // ---------------------------------------------------------------------------

  const renderRegsTab = () => (
    <>
      <ActionBar
        left={<Btn small onClick={() => switchTab('registrations')} disabled={loadingTab}>⟳ Refresh</Btn>}
        right={
          <span style={{ fontFamily: 'var(--font)', fontSize: 10, color: '#808080' }}>
            {regs.length} total
          </span>
        }
      />
      <div style={{ overflowY: 'auto', flex: 1 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 10, fontFamily: 'var(--font)' }}>
          <thead>
            <tr style={{ background: '#D4D0C8' }}>
              {['#', 'Name', 'Email', 'Race', 'Size', 'Submitted'].map(h => (
                <th key={h} style={thStyle}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loadingTab ? (
              <LoadingRow cols={6} />
            ) : regs.length === 0 ? (
              <EmptyRow cols={6} message="No registrations yet." />
            ) : regs.map((r, i) => (
              <tr key={r.id} style={{ background: i % 2 === 0 ? '#fff' : '#f0f0f0' }}>
                <td style={{ ...tdStyle, color: '#808080' }}>{r.id}</td>
                <td style={{ ...tdStyle, fontWeight: 700, whiteSpace: 'nowrap' }}>
                  {r.first_name} {r.last_name}
                </td>
                <td style={tdStyle}>{r.email}</td>
                <td style={{ ...tdStyle, whiteSpace: 'nowrap' }}>{r.race_name}</td>
                <td style={{ ...tdStyle, textAlign: 'center' }}>{r.t_shirt}</td>
                <td style={{ ...tdStyle, whiteSpace: 'nowrap', color: '#808080' }}>
                  {new Date(r.created_at).toLocaleDateString('en-GB', {
                    day: '2-digit', month: 'short', year: 'numeric',
                  })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )

  // ---------------------------------------------------------------------------
  // Render: Results tab
  // ---------------------------------------------------------------------------

  const renderResultForm = () => (
    <div style={{ padding: 10, overflowY: 'auto', flex: 1 }}>
      <div style={{
        fontFamily: 'var(--font)', fontSize: 11, fontWeight: 700, marginBottom: 8,
        borderBottom: '1px solid #808080', paddingBottom: 4,
      }}>
        {editId === 'new' ? '+ Add Result Set' : 'Edit Result Set'}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 12px', marginBottom: 8 }}>
        <FieldRow label="Race Name">
          <input style={inputStyle} value={formData.raceName || ''} onChange={e => patchForm('raceName', e.target.value)} placeholder="Race name" />
        </FieldRow>
        <FieldRow label="Race Date">
          <input style={inputStyle} value={formData.raceDate || ''} onChange={e => patchForm('raceDate', e.target.value)} placeholder="e.g. May 15, 2026" />
        </FieldRow>
      </div>

      <div style={{
        fontFamily: 'var(--font)', fontSize: 10, fontWeight: 700,
        marginBottom: 4, borderBottom: '1px solid #ccc', paddingBottom: 2,
      }}>
        Result Entries
      </div>

      <div style={{ overflowX: 'auto', marginBottom: 6 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 10, fontFamily: 'var(--font)' }}>
          <thead>
            <tr style={{ background: '#D4D0C8' }}>
              {['Place', 'Name', 'BIB', 'Time', 'Pace', 'Category', 'Cat Place', ''].map(h => (
                <th key={h} style={{ ...thStyle, padding: '2px 4px' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(formData.results || []).map((row, idx) => (
              <tr key={idx} style={{ background: idx % 2 === 0 ? '#fff' : '#f0f0f0' }}>
                {['place', 'name', 'bib', 'time', 'pace', 'cat', 'catPlace'].map(key => (
                  <td key={key} style={{ padding: '2px 3px' }}>
                    <input
                      style={{ ...inputStyle, width: key === 'name' ? 120 : 60, minWidth: 0 }}
                      value={row[key] || ''}
                      onChange={e => patchResultRow(idx, key, e.target.value)}
                    />
                  </td>
                ))}
                <td style={{ padding: '2px 3px' }}>
                  <button
                    onClick={() => removeResultRow(idx)}
                    style={{
                      border: 'none', background: '#D4D0C8', cursor: 'default',
                      fontFamily: 'var(--font)', fontSize: 10,
                      boxShadow: BEVEL_RAISED, padding: '1px 5px',
                    }}
                  >✕</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Btn small onClick={addResultRow}>+ Add Row</Btn>

      <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
        <Btn isDefault onClick={saveResults} disabled={saving}>
          {saving ? 'Saving…' : 'Save'}
        </Btn>
        <Btn onClick={clearEdit}>Cancel</Btn>
      </div>
    </div>
  )

  const renderResultsList = () => (
    <>
      <ActionBar
        left={<Btn small onClick={() => switchTab('results')} disabled={loadingTab}>⟳ Refresh</Btn>}
        right={<Btn small onClick={openNewResult}>+ Add Result Set</Btn>}
      />
      <div style={{ overflowY: 'auto', flex: 1 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 10, fontFamily: 'var(--font)' }}>
          <thead>
            <tr style={{ background: '#D4D0C8' }}>
              {['Race Name', 'Date', '# Finishers', 'Actions'].map(h => (
                <th key={h} style={thStyle}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loadingTab ? (
              <LoadingRow cols={4} />
            ) : results.length === 0 ? (
              <EmptyRow cols={4} message="No results yet." />
            ) : results.map((item, i) => (
              <tr key={item.id} style={{ background: i % 2 === 0 ? '#fff' : '#f0f0f0' }}>
                <td style={{ ...tdStyle, fontWeight: 700 }}>{item.raceName}</td>
                <td style={{ ...tdStyle, whiteSpace: 'nowrap' }}>{item.raceDate}</td>
                <td style={{ ...tdStyle, textAlign: 'center' }}>
                  {Array.isArray(item.results) ? item.results.length : 0}
                </td>
                <td style={{ ...tdStyle, whiteSpace: 'nowrap' }}>
                  <span style={{ display: 'inline-flex', gap: 4 }}>
                    <Btn small onClick={() => openEditResult(item)}>Edit</Btn>
                    <Btn small onClick={() => deleteResult(item.id)}>Delete</Btn>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )

  const renderResultsTab = () => (
    editMode === 'results' ? renderResultForm() : renderResultsList()
  )

  // ---------------------------------------------------------------------------
  // Render: Standings tab
  // ---------------------------------------------------------------------------

  const renderStandingsTab = () => (
    <>
      <ActionBar
        left={<Btn small onClick={() => switchTab('standings')} disabled={loadingTab}>⟳ Refresh</Btn>}
        right={
          <Btn small onClick={saveStandings} disabled={saving}>
            {saving ? 'Saving…' : '💾 Save All'}
          </Btn>
        }
      />
      <div style={{ overflowY: 'auto', flex: 1 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 10, fontFamily: 'var(--font)' }}>
          <thead>
            <tr style={{ background: '#D4D0C8' }}>
              {['Rank', 'Badge', 'Name', 'Points', 'Races', 'Best Time', ''].map(h => (
                <th key={h} style={{ ...thStyle, padding: '2px 4px' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loadingTab ? (
              <LoadingRow cols={7} />
            ) : standings.length === 0 ? (
              <EmptyRow cols={7} message="No standings yet. Add a row below." />
            ) : standings.map((row, idx) => (
              <tr key={idx} style={{ background: idx % 2 === 0 ? '#fff' : '#f0f0f0' }}>
                <td style={{ padding: '2px 3px' }}>
                  <input style={{ ...inputStyle, width: 40, minWidth: 0 }} value={row.rank ?? ''} onChange={e => patchStandingRow(idx, 'rank', e.target.value)} />
                </td>
                <td style={{ padding: '2px 3px' }}>
                  <input style={{ ...inputStyle, width: 40, minWidth: 0 }} value={row.badge || ''} onChange={e => patchStandingRow(idx, 'badge', e.target.value)} placeholder="🥇" />
                </td>
                <td style={{ padding: '2px 3px' }}>
                  <input style={{ ...inputStyle, width: 140, minWidth: 0 }} value={row.name || ''} onChange={e => patchStandingRow(idx, 'name', e.target.value)} placeholder="Runner name" />
                </td>
                <td style={{ padding: '2px 3px' }}>
                  <input style={{ ...inputStyle, width: 60, minWidth: 0 }} value={row.points ?? ''} onChange={e => patchStandingRow(idx, 'points', e.target.value)} />
                </td>
                <td style={{ padding: '2px 3px' }}>
                  <input style={{ ...inputStyle, width: 50, minWidth: 0 }} value={row.races ?? ''} onChange={e => patchStandingRow(idx, 'races', e.target.value)} />
                </td>
                <td style={{ padding: '2px 3px' }}>
                  <input style={{ ...inputStyle, width: 80, minWidth: 0 }} value={row.bestTime || ''} onChange={e => patchStandingRow(idx, 'bestTime', e.target.value)} placeholder="1:23:45" />
                </td>
                <td style={{ padding: '2px 3px' }}>
                  <button
                    onClick={() => removeStandingRow(idx)}
                    style={{
                      border: 'none', background: '#D4D0C8', cursor: 'default',
                      fontFamily: 'var(--font)', fontSize: 10,
                      boxShadow: BEVEL_RAISED, padding: '1px 5px',
                    }}
                  >✕</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ padding: '4px 8px', borderTop: '1px solid #808080', flexShrink: 0 }}>
        <Btn small onClick={addStandingRow}>+ Add Row</Btn>
      </div>
    </>
  )

  // ---------------------------------------------------------------------------
  // Render: GPX tab
  // ---------------------------------------------------------------------------

  const renderGpxForm = () => (
    <div style={{ padding: 10, overflowY: 'auto', flex: 1 }}>
      <div style={{
        fontFamily: 'var(--font)', fontSize: 11, fontWeight: 700, marginBottom: 8,
        borderBottom: '1px solid #808080', paddingBottom: 4,
      }}>
        Upload / Replace GPX
      </div>

      <FieldRow label="Race">
        <div style={{
          fontFamily: 'var(--font)', fontSize: 11, padding: '2px 6px',
          boxShadow: BEVEL_SUNKEN, background: '#e8e8e8', height: 22,
          display: 'flex', alignItems: 'center',
        }}>
          {formData.raceName}
        </div>
      </FieldRow>
      <FieldRow label="Filename">
        <input style={inputStyle} value={formData.filename || ''} onChange={e => patchForm('filename', e.target.value)} placeholder="e.g. spring-thaw-5k.gpx" />
      </FieldRow>
      <FieldRow label="Size Display">
        <input style={inputStyle} value={formData.sizeDisplay || ''} onChange={e => patchForm('sizeDisplay', e.target.value)} placeholder="e.g. 42 KB" />
      </FieldRow>
      <FieldRow label="Content (paste GPX XML)">
        <textarea
          style={{ ...textareaStyle, height: 160 }}
          rows={8}
          value={formData.content || ''}
          onChange={e => patchForm('content', e.target.value)}
          placeholder="Paste GPX XML content here..."
        />
      </FieldRow>

      <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
        <Btn isDefault onClick={saveGpx} disabled={saving}>
          {saving ? 'Saving…' : 'Save'}
        </Btn>
        <Btn onClick={clearEdit}>Cancel</Btn>
      </div>
    </div>
  )

  const renderGpxList = () => (
    <>
      <ActionBar
        left={<Btn small onClick={() => switchTab('gpx')} disabled={loadingTab}>⟳ Refresh</Btn>}
        right={null}
      />
      <div style={{ overflowY: 'auto', flex: 1 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 10, fontFamily: 'var(--font)' }}>
          <thead>
            <tr style={{ background: '#D4D0C8' }}>
              {['Race Name', 'Filename', 'Size', 'Status', 'Actions'].map(h => (
                <th key={h} style={thStyle}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loadingTab ? (
              <LoadingRow cols={5} />
            ) : races.length === 0 ? (
              <EmptyRow cols={5} message="No races found. Add races first." />
            ) : races.map((race, i) => {
              const gpx = gpxStatus[race.id]
              return (
                <tr key={race.id} style={{ background: i % 2 === 0 ? '#fff' : '#f0f0f0' }}>
                  <td style={{ ...tdStyle, fontWeight: 700 }}>{race.name}</td>
                  <td style={{ ...tdStyle, color: '#555' }}>{gpx?.filename || '—'}</td>
                  <td style={{ ...tdStyle, color: '#555' }}>{gpx?.sizeDisplay || '—'}</td>
                  <td style={tdStyle}>
                    {gpx ? (
                      <span style={{ color: '#006400', fontWeight: 700 }}>✓ Has GPX</span>
                    ) : (
                      <span style={{ color: '#808080' }}>— No file</span>
                    )}
                  </td>
                  <td style={{ ...tdStyle, whiteSpace: 'nowrap' }}>
                    <span style={{ display: 'inline-flex', gap: 4 }}>
                      <Btn small onClick={() => openGpxUpload(race)}>
                        {gpx ? 'Replace' : 'Upload'}
                      </Btn>
                      {gpx && (
                        <Btn small onClick={() => deleteGpx(race.id)}>Delete</Btn>
                      )}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </>
  )

  const renderGpxTab = () => (
    editMode === 'gpx' ? renderGpxForm() : renderGpxList()
  )

  // ---------------------------------------------------------------------------
  // Render: CMS shell (tab strip + content)
  // ---------------------------------------------------------------------------

  const renderTabContent = () => {
    if (loadingTab && editMode === null) {
      // Show spinner only in list views, not while in a form
    }
    switch (tab) {
      case 'news':          return renderNewsTab()
      case 'races':         return renderRacesTab()
      case 'registrations': return renderRegsTab()
      case 'results':       return renderResultsTab()
      case 'standings':     return renderStandingsTab()
      case 'gpx':           return renderGpxTab()
      default:              return null
    }
  }

  const renderCMS = () => (
    <>
      {renderTabStrip()}
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        {renderTabContent()}
      </div>
      {renderStatusBar()}
    </>
  )

  // ---------------------------------------------------------------------------
  // Root render
  // ---------------------------------------------------------------------------

  return (
    <div style={{
      position: 'fixed',
      top: '6%', left: '50%', transform: 'translateX(-50%)',
      width: 940, maxHeight: '84vh',
      background: '#C0C0C0',
      boxShadow: '2px 2px 0 #fff inset,-2px -2px 0 #808080 inset,4px 4px 0 #000',
      zIndex: 200,
      display: 'flex', flexDirection: 'column',
    }}>
      {/* Title bar */}
      <div style={{
        background: 'linear-gradient(to right,#000080,#1084D0)',
        color: '#fff',
        fontFamily: '"Press Start 2P",monospace', fontSize: 9,
        padding: '4px 8px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        flexShrink: 0, userSelect: 'none',
      }}>
        🔧 Race Director — Admin CMS
        <button
          onClick={onClose}
          style={{
            border: 'none', background: '#C0C0C0', color: '#000',
            width: 16, height: 14, cursor: 'default', fontSize: 9,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: BEVEL_RAISED, padding: 0, lineHeight: 1,
          }}
        >✕</button>
      </div>

      {/* Body */}
      {!authed ? renderLogin() : renderCMS()}
    </div>
  )
}
