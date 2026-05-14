import { useState } from 'react'
import { BEVEL_RAISED, BEVEL_SUNKEN } from '../constants'
import Panel from './Panel'
import Btn from './Btn'

export default function AdminPanel({ onClose }) {
  const [token,   setToken]   = useState('')
  const [authed,  setAuthed]  = useState(false)
  const [rows,    setRows]    = useState([])
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)

  const fetchRegs = async (t) => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/registrations', {
        headers: { Authorization: `Bearer ${t}` },
      })
      if (res.status === 401) { setError('Invalid admin token.'); return }
      if (!res.ok) throw new Error('Server error')
      const data = await res.json()
      setRows(data)
      setAuthed(true)
    } catch {
      setError('Could not connect to server. Is it running?')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      position: 'fixed',
      top: '10%', left: '50%', transform: 'translateX(-50%)',
      width: 740, maxHeight: '78vh',
      background: '#C0C0C0',
      boxShadow: '2px 2px 0 #fff inset,-2px -2px 0 #808080 inset,4px 4px 0 #000',
      zIndex: 200,
      display: 'flex', flexDirection: 'column',
    }}>
      {/* Title bar */}
      <div style={{
        background: 'linear-gradient(to right,#000080,#1084D0)',
        color: '#fff',
        fontFamily: '"Press Start 2P",monospace',
        fontSize: 9,
        padding: '4px 8px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        flexShrink: 0,
        userSelect: 'none',
      }}>
        🔧 Race Director — Registrations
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
      <div style={{ overflow: 'auto', flex: 1, padding: 12 }}>
        {!authed ? (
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
                  style={{
                    flex: 1, fontFamily: 'var(--font)', fontSize: 11,
                    border: 'none', boxShadow: BEVEL_SUNKEN,
                    padding: '2px 6px', height: 22, borderRadius: 0,
                  }}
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
        ) : (
          <Panel title={`📋 REGISTRATIONS (${rows.length} total)`}>
            <div style={{ padding: '4px 8px', display: 'flex', justifyContent: 'flex-end', borderBottom: '1px solid #808080' }}>
              <Btn small onClick={() => fetchRegs(token)} disabled={loading}>
                {loading ? '⟳ Refreshing...' : '⟳ Refresh'}
              </Btn>
            </div>
            {rows.length === 0 ? (
              <div style={{ padding: 16, fontFamily: 'var(--font)', fontSize: 11, textAlign: 'center', color: '#808080' }}>
                No registrations yet.
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', fontSize: 10, fontFamily: 'var(--font)', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#D4D0C8' }}>
                      {['#', 'Name', 'Email', 'Race', 'Size', 'Submitted'].map(h => (
                        <th key={h} style={{
                          padding: '3px 8px', textAlign: 'left',
                          fontWeight: 700, boxShadow: BEVEL_RAISED, whiteSpace: 'nowrap',
                        }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r, i) => (
                      <tr key={r.id} style={{ background: i % 2 === 0 ? '#fff' : '#f0f0f0' }}>
                        <td style={{ padding: '2px 8px', color: '#808080' }}>{r.id}</td>
                        <td style={{ padding: '2px 8px', whiteSpace: 'nowrap', fontWeight: 700 }}>
                          {r.first_name} {r.last_name}
                        </td>
                        <td style={{ padding: '2px 8px' }}>{r.email}</td>
                        <td style={{ padding: '2px 8px', whiteSpace: 'nowrap' }}>{r.race_name}</td>
                        <td style={{ padding: '2px 8px', textAlign: 'center' }}>{r.t_shirt}</td>
                        <td style={{ padding: '2px 8px', whiteSpace: 'nowrap', color: '#808080' }}>
                          {new Date(r.created_at).toLocaleDateString('en-GB', {
                            day: '2-digit', month: 'short', year: 'numeric',
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>
        )}
      </div>
    </div>
  )
}
