import { useState, useEffect, useContext } from 'react'
import { AppCtx } from '../contexts'
import { BEVEL_RAISED, BEVEL_SUNKEN } from '../constants'
import PageHeader from '../components/PageHeader'
import Table from '../components/Table'
import Btn from '../components/Btn'

export default function ResultsPage({ onNavigate }) {
  const { from } = useContext(AppCtx)
  const [results, setResults]     = useState(null)
  const [standings, setStandings] = useState(null)
  const [selectedRace, setSelectedRace] = useState(0)
  const [sortCol, setSortCol] = useState(0)
  const [sortAsc, setSortAsc] = useState(true)
  const [catFilter, setCatFilter] = useState('all')
  const [view, setView] = useState('results')

  useEffect(() => {
    Promise.all([
      fetch('/api/results').then(r => r.json()),
      fetch('/api/standings').then(r => r.json()),
    ]).then(([res, sta]) => { setResults(res); setStandings(sta) })
      .catch(() => { setResults([]); setStandings([]) })
  }, [])

  if (!results || !standings) return (
    <div style={{ padding: 40, textAlign: 'center', fontFamily: 'var(--font)', fontSize: 11 }}>⏳ Loading...</div>
  )

  const race = results[Math.min(selectedRace, results.length - 1)]
  const cats = ['all', ...new Set(race.results.map(r => r.cat))]
  const filtered = race.results.filter(r => catFilter === 'all' || r.cat === catFilter)
  const headers = ['Place', 'Name', 'BIB', 'Time', 'Pace', 'Category', 'Cat Place']
  const rows = filtered.map(r => [r.place, r.name, '#' + r.bib, r.time, r.pace, r.cat, r.catPlace])
  const sorted = [...rows].sort((a, b) => {
    const va = a[sortCol], vb = b[sortCol]
    const cmp = typeof va === 'number' ? va - vb : String(va).localeCompare(String(vb))
    return sortAsc ? cmp : -cmp
  })

  return (
    <div style={{ background: '#C0C0C0', minHeight: '100%' }}>
      <PageHeader title="RESULTS" subtitle="1997 Season — Complete race results and series standings" />
      <div style={{ padding: 8 }}>
        <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
          <Btn onClick={() => setView('results')} style={{ boxShadow: view === 'results' ? BEVEL_SUNKEN : BEVEL_RAISED }}>📋 Race Results</Btn>
          <Btn onClick={() => setView('standings')} style={{ boxShadow: view === 'standings' ? BEVEL_SUNKEN : BEVEL_RAISED }}>🏆 Series Standings</Btn>
        </div>

        {view === 'standings' ? (
          <div>
            <div style={{ fontSize: 11, fontFamily: 'var(--font)', fontWeight: 700, marginBottom: 8 }}>
              1997 SERIES STANDINGS — FINAL
            </div>
            <Table
              headers={[{ label: 'Rank' }, { label: 'Name' }, { label: 'Points' }, { label: 'Races Completed' }, { label: 'Best Time' }]}
              rows={standings.map(r => [(r.badge || '') + ' ' + r.rank, r.name, r.points, r.races, r.bestTime])}
            />
          </div>
        ) : (
          <div>
            <div style={{ display: 'flex', gap: 4, marginBottom: 8, flexWrap: 'wrap' }}>
              {results.map((r, i) => (
                <Btn key={i} small onClick={() => { setSelectedRace(i); setCatFilter('all'); setSortCol(0) }} style={{ boxShadow: selectedRace === i ? BEVEL_SUNKEN : BEVEL_RAISED }}>
                  {r.raceName.replace(' 1997', '')}
                </Btn>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 4, alignItems: 'center', marginBottom: 8, flexWrap: 'wrap' }}>
              <span style={{ fontFamily: 'var(--font)', fontSize: 11 }}>Category:</span>
              {cats.map(c => (
                <Btn key={c} small onClick={() => setCatFilter(c)} style={{ boxShadow: catFilter === c ? BEVEL_SUNKEN : BEVEL_RAISED, minWidth: 40 }}>
                  {c === 'all' ? 'All' : c}
                </Btn>
              ))}
            </div>
            <div style={{ background: '#fff', boxShadow: BEVEL_SUNKEN }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11, fontFamily: 'var(--font)' }}>
                <thead>
                  <tr>
                    {headers.map((h, i) => (
                      <th
                        key={i}
                        style={{
                          background: sortCol === i ? from : '#D4D0C8',
                          color: sortCol === i ? '#fff' : '#000',
                          boxShadow: BEVEL_RAISED,
                          padding: '3px 8px',
                          textAlign: 'left',
                          cursor: 'default',
                          whiteSpace: 'nowrap',
                          userSelect: 'none',
                        }}
                        onClick={() => {
                          if (sortCol === i) setSortAsc(a => !a)
                          else { setSortCol(i); setSortAsc(true) }
                        }}
                      >
                        {h}{sortCol === i ? (sortAsc ? ' ▲' : ' ▼') : ''}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((row, ri) => (
                    <tr key={ri} style={{ background: ri % 2 === 0 ? '#fff' : '#f5f5f5' }}>
                      {row.map((cell, ci) => (
                        <td
                          key={ci}
                          style={{
                            padding: '2px 8px',
                            borderBottom: '1px solid #E0E0E0',
                            fontWeight: ci === 3 ? 700 : 400,
                            color: ci === 0 && cell <= 3 ? from : '#000',
                          }}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ fontSize: 10, fontFamily: 'var(--font)', color: '#808080', marginTop: 4 }}>
              {filtered.length} finishers · {race.raceDate} · Click column headers to sort
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
