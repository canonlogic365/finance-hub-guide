import type { ReactNode } from 'react'
import { colLetter } from '../lib/format'

export function SheetFrame({
  columns,
  children,
}: {
  columns: number
  children: ReactNode
}) {
  return (
    <div className="sheet-frame">
      <table className="sheet-table">
        <thead>
          <tr>
            <th className="corner-header" />
            {Array.from({ length: columns }, (_, index) => (
              <th key={index} className="col-header">
                {colLetter(index)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}

export function SheetRow({
  n,
  children,
}: {
  n: number
  children: ReactNode
}) {
  return (
    <tr>
      <th className="row-header">{n}</th>
      {children}
    </tr>
  )
}

export function EmptyCells({ count, startCol, row }: { count: number; startCol: number; row: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <td key={index} className="sheet-cell cell-empty" data-address={`${colLetter(startCol + index)}${row}`} />
      ))}
    </>
  )
}
