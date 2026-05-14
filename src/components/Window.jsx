import { useState, useRef, useContext } from 'react'
import { AppCtx } from '../contexts'
import { BEVEL_RAISED } from '../constants'
import WinBtn from './WinBtn'
import MenuBar from './MenuBar'
import { StatusBar } from './StatusBar'

export default function Window({ title, icon = '🖥', children, width = 900, height = 600, x = 30, y = 20, onClose, menuBar, toolbar, statusBar, style = {}, zIndex = 10 }) {
  const { from, to } = useContext(AppCtx)
  const [pos, setPos] = useState({ x, y })
  const [maximized, setMaximized] = useState(false)
  const [active] = useState(true)
  const dragging = useRef(null)

  const handleTitleMouseDown = (e) => {
    if (maximized) return
    dragging.current = { sx: e.clientX - pos.x, sy: e.clientY - pos.y }
    const onMove = e2 => dragging.current && setPos({ x: e2.clientX - dragging.current.sx, y: e2.clientY - dragging.current.sy })
    const onUp = () => {
      dragging.current = null
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  const winStyle = maximized
    ? { position: 'fixed', inset: 0, width: '100%', height: '100%' }
    : { position: 'absolute', left: pos.x, top: pos.y, width, height }

  return (
    <div style={{
      ...winStyle,
      background: '#C0C0C0',
      boxShadow: BEVEL_RAISED,
      display: 'flex',
      flexDirection: 'column',
      userSelect: 'none',
      zIndex,
      ...style,
    }}>
      {/* Title bar */}
      <div
        style={{
          background: active ? `linear-gradient(to right,${from},${to})` : '#808080',
          color: '#fff',
          fontFamily: 'var(--font)',
          fontSize: 11,
          fontWeight: 700,
          height: 18,
          display: 'flex',
          alignItems: 'center',
          padding: '0 4px',
          gap: 4,
          cursor: 'default',
          flexShrink: 0,
        }}
        onMouseDown={handleTitleMouseDown}
      >
        <span style={{ fontSize: 12, lineHeight: 1 }}>{icon}</span>
        <span style={{ flex: 1, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{title}</span>
        <div style={{ display: 'flex', gap: 2 }}>
          {[['_', null], ['□', () => setMaximized(m => !m)], ['✕', onClose]].map(([lbl, fn]) => (
            <WinBtn key={lbl} label={lbl} onClick={fn} bold={lbl === '✕'} />
          ))}
        </div>
      </div>

      {menuBar && <MenuBar menus={menuBar} />}

      {toolbar && (
        <div style={{
          background: '#D4D0C8',
          minHeight: 26,
          display: 'flex',
          alignItems: 'center',
          padding: '0 4px',
          gap: 2,
          borderBottom: '1px solid #808080',
          flexShrink: 0,
          flexWrap: 'wrap',
        }}>
          {toolbar}
        </div>
      )}

      <div style={{ flex: 1, overflow: 'auto', position: 'relative', userSelect: 'text' }}>
        {children}
      </div>

      {statusBar && <StatusBar>{statusBar}</StatusBar>}
    </div>
  )
}
