import { useContext } from 'react'
import { AppCtx } from '../contexts'

export default function PageHeader({ title, subtitle }) {
  const { from } = useContext(AppCtx)
  return (
    <div style={{ background: from, padding: '10px 16px', borderBottom: '2px solid rgba(0,0,0,0.3)' }}>
      <div style={{ fontFamily: '"Press Start 2P",monospace', fontSize: 10, color: '#FFFF00', marginBottom: subtitle ? 4 : 0, lineHeight: 1.5 }}>
        {title}
      </div>
      {subtitle && (
        <div style={{ fontFamily: 'var(--font)', fontSize: 11, color: '#C0C0FF' }}>
          {subtitle}
        </div>
      )}
    </div>
  )
}
