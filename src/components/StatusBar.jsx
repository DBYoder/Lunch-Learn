import { BEVEL_FLAT } from '../constants'

export function StatusBar({ children }) {
  return (
    <div style={{
      background: '#D4D0C8',
      height: 20,
      display: 'flex',
      alignItems: 'center',
      padding: '0 4px',
      gap: 4,
      borderTop: '1px solid #808080',
      flexShrink: 0,
    }}>
      {children}
    </div>
  )
}

export function StatusCell({ children, flex }) {
  return (
    <div style={{
      boxShadow: BEVEL_FLAT,
      padding: '0 6px',
      height: 16,
      display: 'flex',
      alignItems: 'center',
      fontSize: 11,
      fontFamily: 'var(--font)',
      flex: flex || undefined,
      whiteSpace: 'nowrap',
      overflow: 'hidden',
    }}>
      {children}
    </div>
  )
}
