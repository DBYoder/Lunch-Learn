import { useEffect, useContext } from 'react'
import { AppCtx } from '../contexts'
import { BEVEL_RAISED } from '../constants'
import Sep from './Sep'

export default function StartMenu({ onClose, onNavigate }) {
  const { from, to } = useContext(AppCtx)

  useEffect(() => {
    const close = () => onClose()
    setTimeout(() => window.addEventListener('mousedown', close), 0)
    return () => window.removeEventListener('mousedown', close)
  }, [])

  const items = [
    { label: '🏃 Upcoming Races', page: 'upcoming' },
    { label: '🏆 Results', page: 'results' },
    { label: '📋 Sign Up', page: 'signup' },
    { label: '🗺 GPX Files', page: 'gpx' },
    '-',
    { label: '🏠 Home', page: 'home' },
  ]

  return (
    <div
      style={{
        position: 'absolute',
        bottom: '100%',
        left: 0,
        width: 200,
        background: '#D4D0C8',
        boxShadow: BEVEL_RAISED,
        zIndex: 9999,
      }}
      onMouseDown={e => e.stopPropagation()}
    >
      <div style={{ display: 'flex' }}>
        <div style={{
          width: 28,
          background: `linear-gradient(to top,${from},${to})`,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          padding: 4,
          flexShrink: 0,
          writingMode: 'vertical-rl',
          transform: 'rotate(180deg)',
          color: '#fff',
          fontFamily: 'var(--font)',
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: 1,
        }}>
          TrailBlaze '98
        </div>
        <div style={{ flex: 1 }}>
          {items.map((item, i) =>
            item === '-'
              ? <Sep key={i} />
              : (
                <div
                  key={i}
                  style={{
                    padding: '5px 12px',
                    fontSize: 11,
                    fontFamily: 'var(--font)',
                    cursor: 'default',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = '#000080'
                    e.currentTarget.style.color = '#fff'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = 'transparent'
                    e.currentTarget.style.color = '#000'
                  }}
                  onMouseDown={e => { e.stopPropagation(); onNavigate(item.page) }}
                >
                  {item.label}
                </div>
              )
          )}
        </div>
      </div>
    </div>
  )
}
