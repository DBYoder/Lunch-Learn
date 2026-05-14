import { BEVEL_SUNKEN } from '../constants'

export default function Select({ value, onChange, children, style={} }) {
  return (
    <select
      value={value}
      onChange={e => onChange && onChange(e.target.value)}
      style={{
        fontFamily: 'var(--font)',
        fontSize: 11,
        border: 'none',
        borderRadius: 0,
        background: '#fff',
        boxShadow: BEVEL_SUNKEN,
        padding: '2px 4px',
        ...style,
      }}
    >
      {children}
    </select>
  )
}
