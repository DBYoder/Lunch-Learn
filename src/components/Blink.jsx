import { useState, useEffect } from 'react'

export default function Blink({ children, interval = 800 }) {
  const [vis, setVis] = useState(true)

  useEffect(() => {
    const id = setInterval(() => setVis(v => !v), interval)
    return () => clearInterval(id)
  }, [interval])

  return (
    <span style={{ visibility: vis ? 'visible' : 'hidden' }}>
      {children}
    </span>
  )
}
