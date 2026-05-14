import { useState, useEffect } from 'react'
import { BEVEL_RAISED, BEVEL_SUNKEN } from '../constants'
import Sep from './Sep'
import Btn from './Btn'
import StartMenu from './StartMenu'

export default function Taskbar({ windows, activeWindow, onWindowClick, onStart }) {
  const [time, setTime] = useState('')
  const [showStart, setShowStart] = useState(false)

  useEffect(() => {
    const tick = () => {
      const n = new Date()
      setTime(n.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }))
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <div style={{
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      height: 28,
      background: '#C0C0C0',
      boxShadow: 'inset 0 1px 0 #fff',
      zIndex: 9000,
      display: 'flex',
      alignItems: 'center',
      gap: 4,
      padding: '0 4px',
    }}>
      <div style={{ position: 'relative' }}>
        <Btn
          onClick={() => setShowStart(s => !s)}
          style={{ minWidth: 54, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4, padding: '2px 8px' }}
        >
          ⊞ Start
        </Btn>
        {showStart && (
          <StartMenu
            onClose={() => setShowStart(false)}
            onNavigate={(p) => { onStart && onStart(p); setShowStart(false) }}
          />
        )}
      </div>

      <Sep vertical />

      <div style={{ display: 'flex', gap: 2, flex: 1 }}>
        {windows.map(w => (
          <button
            key={w.id}
            style={{
              fontFamily: 'var(--font)',
              fontSize: 11,
              border: 'none',
              borderRadius: 0,
              cursor: 'default',
              background: '#D4D0C8',
              color: '#000',
              padding: '2px 8px',
              maxWidth: 150,
              textAlign: 'left',
              boxShadow: w.id === activeWindow ? BEVEL_SUNKEN : BEVEL_RAISED,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
            onClick={() => onWindowClick && onWindowClick(w.id)}
          >
            {w.icon} {w.title}
          </button>
        ))}
      </div>

      <div style={{
        boxShadow: BEVEL_SUNKEN,
        display: 'flex',
        alignItems: 'center',
        gap: 4,
        padding: '2px 8px',
        fontSize: 11,
        fontFamily: 'var(--font)',
        height: 22,
        flexShrink: 0,
      }}>
        🔊 🌐 {time}
      </div>
    </div>
  )
}
