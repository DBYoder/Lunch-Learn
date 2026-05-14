import { useState } from 'react'
import { BEVEL_RAISED, BEVEL_SUNKEN } from '../constants'

export default function WinBtn({ label, onClick, bold }) {
  const [pressed, setPressed] = useState(false)
  return (
    <button
      style={{
        width: 16,
        height: 14,
        background: '#D4D0C8',
        border: 'none',
        borderRadius: 0,
        fontSize: 9,
        fontFamily: 'var(--font)',
        fontWeight: bold ? 900 : 700,
        cursor: 'default',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: pressed ? BEVEL_SUNKEN : BEVEL_RAISED,
        padding: 0,
        color: '#000',
      }}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => { setPressed(false); onClick && onClick() }}
      onMouseLeave={() => setPressed(false)}
    >
      {label}
    </button>
  )
}
