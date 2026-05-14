import { BEVEL_SUNKEN } from '../constants'

export default function Input({ value, onChange, style={}, type='text', placeholder, readOnly }) {
  return (
    <input
      type={type}
      value={value}
      placeholder={placeholder}
      readOnly={readOnly}
      onChange={e => onChange && onChange(e.target.value)}
      style={{
        fontFamily: 'var(--font)',
        fontSize: 11,
        border: 'none',
        borderRadius: 0,
        background: readOnly ? '#C0C0C0' : '#fff',
        color: '#000',
        boxShadow: BEVEL_SUNKEN,
        padding: '2px 4px',
        width: '100%',
        ...style,
      }}
    />
  )
}
