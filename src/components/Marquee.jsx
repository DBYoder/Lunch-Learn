export default function Marquee({ children, speed = 30 }) {
  return (
    <div style={{ overflow: 'hidden', whiteSpace: 'nowrap', width: '100%' }}>
      <div style={{ display: 'inline-block', animation: `marquee ${speed}s linear infinite` }}>
        {children}
      </div>
    </div>
  )
}
