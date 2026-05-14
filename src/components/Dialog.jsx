import Btn from './Btn'
import { BEVEL_RAISED } from '../constants'

export default function Dialog({ title, icon = '⚠', children, buttons, onClose }) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.3)' }}>
      <div style={{ background: '#C0C0C0', boxShadow: BEVEL_RAISED, minWidth: 300, maxWidth: 400 }}>
        <div style={{ background: 'linear-gradient(to right,#000080,#1084D0)', color: '#fff', fontSize: 11, fontWeight: 700, fontFamily: 'var(--font)', height: 18, display: 'flex', alignItems: 'center', padding: '0 4px', gap: 4 }}>
          {icon} {title}
        </div>
        <div style={{ padding: 16, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <div style={{ fontSize: 28 }}>{icon}</div>
          <div style={{ fontSize: 11, fontFamily: 'var(--font)', lineHeight: 1.4, flex: 1 }}>{children}</div>
        </div>
        <div style={{ padding: '8px 16px', display: 'flex', justifyContent: 'center', gap: 8, borderTop: '1px solid #808080' }}>
          {buttons.map((b, i) => (
            <Btn key={i} onClick={b.onClick} isDefault={i === 0}>{b.label}</Btn>
          ))}
        </div>
      </div>
    </div>
  )
}
