import { useState } from 'react'

export default function DesktopIcon98({ icon, label, onDoubleClick }) {
  const [selected, setSelected] = useState(false)

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
        cursor: 'default',
        userSelect: 'none',
        width: 64,
      }}
      onClick={e => { e.stopPropagation(); setSelected(s => !s) }}
      onDoubleClick={onDoubleClick}
    >
      <div style={{
        fontSize: 28,
        lineHeight: 1,
        filter: selected ? 'brightness(0.6) sepia(1) hue-rotate(200deg)' : 'none',
      }}>
        {icon}
      </div>
      <div style={{
        fontSize: 11,
        fontFamily: 'var(--font)',
        textAlign: 'center',
        lineHeight: 1.2,
        background: selected ? '#000080' : 'transparent',
        color: '#fff',
        padding: '1px 3px',
        wordBreak: 'break-word',
        textShadow: selected ? 'none' : '1px 1px 0 #000',
      }}>
        {label}
      </div>
    </div>
  )
}
