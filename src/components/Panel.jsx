import { useContext } from 'react'
import { AppCtx } from '../contexts'
import { BEVEL_RAISED } from '../constants'

export default function Panel({ title, children }) {
  const { from, to } = useContext(AppCtx)

  return (
    <div style={{ background: '#C0C0C0', boxShadow: BEVEL_RAISED }}>
      <div style={{
        background: `linear-gradient(to right,${from},${to})`,
        color: '#fff',
        fontFamily: 'var(--font)',
        fontSize: 11,
        fontWeight: 700,
        padding: '2px 8px',
        height: 18,
        display: 'flex',
        alignItems: 'center',
      }}>
        {title}
      </div>
      <div>{children}</div>
    </div>
  )
}
