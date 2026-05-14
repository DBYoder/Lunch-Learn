import { useContext } from 'react'
import { AppCtx } from '../contexts'
import { BEVEL_RAISED } from '../constants'

export default function Table({ headers, rows, onRowClick, selectedRow }) {
  const { from } = useContext(AppCtx)
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11, fontFamily: 'var(--font)' }}>
      <thead>
        <tr>
          {headers.map((h, i) => (
            <th key={i} style={{ background: '#D4D0C8', boxShadow: BEVEL_RAISED, padding: '3px 8px', textAlign: 'left', fontWeight: 700, whiteSpace: 'nowrap' }}>
              {h.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, ri) => (
          <tr
            key={ri}
            style={{ background: selectedRow === ri ? from : ri % 2 === 0 ? '#fff' : '#f0f0f0', color: selectedRow === ri ? '#fff' : '#000', cursor: onRowClick ? 'default' : 'default' }}
            onClick={() => onRowClick && onRowClick(ri, row)}
          >
            {row.map((cell, ci) => (
              <td key={ci} style={{ padding: '2px 8px', borderBottom: '1px solid #C0C0C0', whiteSpace: 'nowrap' }}>
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
