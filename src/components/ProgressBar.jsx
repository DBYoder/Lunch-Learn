import { useContext } from 'react'
import { AppCtx } from '../contexts'
import { BEVEL_SUNKEN } from '../constants'

export default function ProgressBar({ value, max=100, style={} }) {
  const { from, to } = useContext(AppCtx)
  const pct = Math.min(100, Math.round((value / max) * 100))
  return (
    <div style={{ background: '#fff', boxShadow: BEVEL_SUNKEN, height: 16, position: 'relative', overflow: 'hidden', ...style }}>
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        bottom: 0,
        width: `${pct}%`,
        background: `repeating-linear-gradient(90deg,${from} 0px,${from} 10px,${to} 10px,${to} 20px)`,
        transition: 'width 0.3s steps(10)',
      }} />
    </div>
  )
}
