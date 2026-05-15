import { useState, useEffect } from 'react'
import { BEVEL_RAISED, BEVEL_SUNKEN } from '../constants'
import PageHeader from '../components/PageHeader'
import Panel from '../components/Panel'
import ProgressBar from '../components/ProgressBar'
import Btn from '../components/Btn'

export default function GPXPage({ defaultRaceId }) {
  const [races, setRaces] = useState(null)
  const [downloading, setDownloading] = useState(null)
  const [downloaded, setDownloaded] = useState([])
  const [progress, setProgress] = useState({})

  useEffect(() => {
    fetch('/api/races').then(r => r.json()).then(setRaces).catch(() => setRaces([]))
  }, [])

  if (!races) return (
    <div style={{ padding: 40, textAlign: 'center', fontFamily: 'var(--font)', fontSize: 11 }}>⏳ Loading...</div>
  )

  const handleDownload = (raceId) => {
    if (downloaded.includes(raceId)) return
    setDownloading(raceId)
    setProgress(p => ({ ...p, [raceId]: 0 }))
    let pct = 0
    const id = setInterval(() => {
      pct += Math.floor(Math.random() * 15) + 5
      if (pct >= 100) {
        clearInterval(id)
        setProgress(p => ({ ...p, [raceId]: 100 }))
        setDownloading(null)
        setDownloaded(d => [...d, raceId])
      } else {
        setProgress(p => ({ ...p, [raceId]: pct }))
      }
    }, 200)
  }

  return (
    <div style={{ background: '#C0C0C0', minHeight: '100%' }}>
      <PageHeader
        title="GPX COURSE FILES"
        subtitle="Download GPS track files for all 1998 races. Compatible with Garmin, Suunto, Polar and most GPS devices."
      />
      <div style={{ padding: 8 }}>
        <div style={{ background: '#D4D0C8', boxShadow: BEVEL_RAISED, padding: 10, marginBottom: 8, fontSize: 11, fontFamily: 'var(--font)', lineHeight: 1.5 }}>
          📁 GPX files contain the official course route including all aid station waypoints, checkpoints, and course boundaries.{' '}
          <b>Files updated: April 18, 1998. </b>
          If your device does not support GPX, contact us for TCX or KML format.
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font)', fontSize: 11 }}>
          <thead>
            <tr>
              {['Race', 'Date', 'Distance', 'Elevation', 'Waypoints', 'File Size', 'Format', 'Download'].map(h => (
                <th key={h} style={{ background: '#D4D0C8', boxShadow: BEVEL_RAISED, padding: '4px 10px', textAlign: 'left', whiteSpace: 'nowrap', fontWeight: 700 }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {races.map((race, i) => (
              <tr key={race.id} style={{ background: i % 2 === 0 ? '#fff' : '#f5f5f5' }}>
                <td style={{ padding: '6px 10px', fontWeight: 700 }}>{race.name}</td>
                <td style={{ padding: '6px 10px' }}>{race.date}</td>
                <td style={{ padding: '6px 10px' }}>{race.distance}</td>
                <td style={{ padding: '6px 10px' }}>{race.elevation}</td>
                <td style={{ padding: '6px 10px' }}>{race.aidStations + 2}</td>
                <td style={{ padding: '6px 10px' }}>{race.gpxSize}</td>
                <td style={{ padding: '6px 10px' }}>GPX 1.1</td>
                <td style={{ padding: '6px 10px' }}>
                  {downloading === race.id ? (
                    <div style={{ width: 120 }}>
                      <div style={{ fontSize: 10, marginBottom: 2 }}>Downloading... {progress[race.id] || 0}%</div>
                      <ProgressBar value={progress[race.id] || 0} max={100} style={{ height: 12 }} />
                    </div>
                  ) : downloaded.includes(race.id) ? (
                    <span style={{ color: '#00C000', fontWeight: 700 }}>✓ Downloaded</span>
                  ) : (
                    <Btn small onClick={() => handleDownload(race.id)}>💾 Download</Btn>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ marginTop: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <Panel title="📱 DEVICE COMPATIBILITY">
            <div style={{ padding: 8, fontSize: 11, fontFamily: 'var(--font)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <tbody>
                  {[
                    ['Garmin Forerunner', '✓ GPX'],
                    ['Garmin eTrex', '✓ GPX'],
                    ['Suunto Ambit', '✓ GPX'],
                    ['Polar Vantage', '✓ GPX'],
                    ['Silva GPS', '✓ GPX'],
                    ['Casio Pro Trek', 'TCX only'],
                    ['Timex Ironman', 'TCX only'],
                    ['Paper Map', 'Available at reg.'],
                  ].map(([dev, fmt], i) => (
                    <tr key={i} style={{ background: i % 2 === 0 ? '#fff' : '#f0f0f0' }}>
                      <td style={{ padding: '2px 6px' }}>{dev}</td>
                      <td style={{ padding: '2px 6px', color: fmt.startsWith('✓') ? '#00C000' : '#808080', fontWeight: 700 }}>{fmt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>

          <Panel title="❓ GPX HELP">
            <div style={{ padding: 8, fontSize: 11, fontFamily: 'var(--font)', lineHeight: 1.6 }}>
              <p>1. Download the GPX file to your computer.</p>
              <p>2. Connect your GPS device via USB or serial port.</p>
              <p>3. Use your device's software (e.g. Garmin MapSource) to transfer the file.</p>
              <p>4. Navigate to "Saved Routes" or "Courses" on your device.</p>
              <br />
              <p><b>Note:</b> GPX files are for navigation only. Official course markings take precedence on race day.</p>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  )
}
