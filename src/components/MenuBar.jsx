import { useState, useEffect } from 'react'
import { BEVEL_RAISED } from '../constants'
import Sep from './Sep'

export default function MenuBar({ menus }) {
  const [open, setOpen] = useState(null)

  useEffect(() => {
    if (open !== null) {
      const close = () => setOpen(null)
      window.addEventListener('mousedown', close)
      return () => window.removeEventListener('mousedown', close)
    }
  }, [open])

  return (
    <div style={{
      background: '#D4D0C8',
      display: 'flex',
      alignItems: 'center',
      height: 20,
      borderBottom: '1px solid #808080',
      flexShrink: 0,
      padding: '0 2px',
      userSelect: 'none',
    }}>
      {menus.map((menu, i) => (
        <div key={i} style={{ position: 'relative' }}>
          <div
            style={{
              padding: '2px 8px',
              fontSize: 11,
              fontFamily: 'var(--font)',
              cursor: 'default',
              background: open === i ? '#000080' : 'transparent',
              color: open === i ? '#fff' : '#000',
            }}
            onMouseDown={e => { e.stopPropagation(); setOpen(open === i ? null : i) }}
          >
            {menu.label}
          </div>
          {open === i && (
            <div
              style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                minWidth: 150,
                zIndex: 1000,
                background: '#D4D0C8',
                boxShadow: BEVEL_RAISED,
              }}
              onMouseDown={e => e.stopPropagation()}
            >
              {menu.items.map((item, j) =>
                item === '-'
                  ? <Sep key={j} />
                  : (
                    <div
                      key={j}
                      style={{
                        padding: '3px 20px 3px 24px',
                        fontSize: 11,
                        fontFamily: 'var(--font)',
                        cursor: 'default',
                        whiteSpace: 'nowrap',
                      }}
                      onMouseEnter={e => e.target.style.background = '#000080'}
                      onMouseLeave={e => e.target.style.background = 'transparent'}
                      onMouseDown={e => {
                        e.stopPropagation()
                        item.onClick && item.onClick()
                        setOpen(null)
                      }}
                    >
                      <span style={{ color: 'inherit' }}>{item.label}</span>
                    </div>
                  )
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
