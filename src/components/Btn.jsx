import { useState } from 'react'
import { BEVEL_RAISED, BEVEL_SUNKEN } from '../constants'

export default function Btn({ children, onClick, disabled, isDefault, style={}, small }) {
  const [pressed, setPressed] = useState(false)
  const pad = small ? '2px 8px' : '4px 12px'
  return (
    <button
      disabled={disabled}
      style={{
        fontFamily: 'var(--font)',
        fontSize: 11,
        border: 'none',
        borderRadius: 0,
        cursor: 'default',
        background: '#D4D0C8',
        color: disabled ? '#808080' : '#000',
        padding: pressed ? '5px 11px 3px 13px' : pad,
        minWidth: small ? 60 : 75,
        textAlign: 'center',
        userSelect: 'none',
        boxShadow: pressed ? BEVEL_SUNKEN : BEVEL_RAISED,
        outline: isDefault ? '2px solid #000' : 'none',
        outlineOffset: -2,
        textShadow: disabled ? '1px 1px 0 #fff' : 'none',
        ...style,
      }}
      onMouseDown={() => !disabled && setPressed(true)}
      onMouseUp={() => { setPressed(false); !disabled && onClick && onClick() }}
      onMouseLeave={() => setPressed(false)}
    >
      {children}
    </button>
  )
}
