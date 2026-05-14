import { BEVEL_SUNKEN } from '../constants'

export default function VisitorCounter({ count }) {
  const digits = String(count).padStart(7, '0').split('')

  return (
    <div style={{
      display: 'inline-flex',
      gap: 1,
      background: '#000',
      padding: '2px 4px',
      boxShadow: BEVEL_SUNKEN,
    }}>
      {digits.map((d, i) => (
        <span key={i} style={{
          fontFamily: '"VT323",monospace',
          fontSize: 24,
          color: '#ff4400',
          background: '#1a0000',
          width: 16,
          textAlign: 'center',
          lineHeight: 1,
        }}>
          {d}
        </span>
      ))}
    </div>
  )
}
