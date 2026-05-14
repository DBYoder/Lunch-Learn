export default function Sep({ vertical }) {
  if (vertical) {
    return (
      <div style={{
        width: 1,
        background: '#808080',
        boxShadow: '1px 0 0 #fff',
        margin: '0 3px',
        height: 18,
        flexShrink: 0,
      }} />
    )
  }
  return (
    <hr style={{
      border: 'none',
      borderTop: '1px solid #808080',
      borderBottom: '1px solid #fff',
      margin: '4px 0',
    }} />
  )
}
