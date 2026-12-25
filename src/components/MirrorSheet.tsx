import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { tourTargetsFor, TOUR_RANGES } from '../data/tour'
import { SHEET_LAYOUT, type LayoutCell } from '../engine/eval'
import { useWorkbook } from '../state/WorkbookContext'
import type { TabId } from '../types'

const VIEW: Record<TabId, { rows: number; cols: string[]; widths: Record<string, number> }> = {
  dashboard: {
    rows: 40,
    cols: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
    widths: { A: 185, B: 185, C: 185, D: 185, E: 185, F: 185, G: 280, H: 100 },
  },
  intake: {
    rows: 30,
    cols: ['A', 'B', 'C', 'D', 'E'],
    widths: { A: 190, B: 430, C: 160, D: 300, E: 100 },
  },
  accounts: {
    rows: 25,
    cols: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'],
    widths: { A: 180, B: 135, C: 135, D: 135, E: 135, F: 135, G: 135, H: 135, I: 135, J: 135, K: 135, L: 280 },
  },
  debts: {
    rows: 23,
    cols: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'],
    widths: { A: 165, B: 130, C: 130, D: 130, E: 130, F: 130, G: 130, H: 130, I: 130, J: 130, K: 130, L: 240 },
  },
  budget: {
    rows: 42,
    cols: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
    widths: { A: 130, B: 130, C: 250, D: 140, E: 140, F: 140, G: 280, H: 100 },
  },
  goals: {
    rows: 22,
    cols: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K'],
    widths: { A: 180, B: 130, C: 130, D: 130, E: 130, F: 130, G: 130, H: 130, I: 130, J: 130, K: 280 },
  },
  csv: {
    rows: 109,
    cols: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'],
    widths: { A: 130, B: 130, C: 130, D: 260, E: 150, F: 125, G: 125, H: 125, I: 125, J: 100 },
  },
  advisor: {
    rows: 26,
    cols: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
    widths: { A: 130, B: 130, C: 280, D: 280, E: 130, F: 130, G: 130, H: 100 },
  },
}

function normalizeInput(cell: LayoutCell | undefined, value: string): string {
  if (!cell) return value
  const trimmed = value.trim()
  if (cell.format.includes('%')) {
    const n = Number(trimmed.replace('%', ''))
    if (!Number.isFinite(n)) return trimmed
    return String(trimmed.includes('%') || Math.abs(n) > 1 ? n / 100 : n)
  }
  if (cell.format.includes('$') || cell.format.includes('#,##0')) {
    const n = Number(trimmed.replace(/[$,\s]/g, ''))
    return Number.isFinite(n) && trimmed !== '' ? String(n) : trimmed
  }
  return value
}

function AssetChart() {
  const { engine } = useWorkbook()
  const rows = ['A9', 'A10', 'A11', 'A12', 'A13', 'A14'].map((address, index) => {
    const valueAddress = `D${9 + index}`
    const label = engine.display('dashboard', address)
    const raw = engine.value('dashboard', valueAddress)
    const amount = typeof raw === 'number' ? raw : 0
    return { label, amount }
  })
  const max = Math.max(...rows.map((row) => row.amount), 1)
  const chartTour = TOUR_RANGES['tour-dashboard-kpis'].cells.includes('CHART') ? 'tour-dashboard-kpis' : ''
  const chartRef = useRef<HTMLDivElement | null>(null)

  useLayoutEffect(() => {
    const chart = chartRef.current
    const anchor = document.querySelector<HTMLElement>('[data-address="E7"]')
    const frame = chart?.parentElement
    if (!chart || !anchor || !frame) return
    const frameRect = frame.getBoundingClientRect()
    const anchorRect = anchor.getBoundingClientRect()
    chart.style.left = `${anchorRect.left - frameRect.left}px`
    chart.style.top = `${anchorRect.top - frameRect.top}px`
    const history = document.querySelector<HTMLElement>('[data-address="A23"]')
    if (history) {
      const historyRect = history.getBoundingClientRect()
      chart.style.height = `${Math.max(220, historyRect.top - anchorRect.top - 8)}px`
    }
  })

  return (
    <div ref={chartRef} className="asset-chart" data-tour={chartTour} aria-label="Active Assets by Category">
      <div className="asset-chart-title">Active Assets by Category</div>
      <div className="asset-chart-body">
        {rows.map((row) => (
          <div className="asset-chart-row" key={row.label}>
            <span className="asset-chart-label">{row.label}</span>
            <span className="asset-chart-track">
              <span className="asset-chart-bar" style={{ width: `${(row.amount / max) * 100}%` }} />
            </span>
          </div>
        ))}
        <div className="asset-chart-axis">
          <span>$0</span>
          <span>${Math.round(max / 2).toLocaleString('en-US')}</span>
          <span>${Math.round(max).toLocaleString('en-US')}</span>
        </div>
      </div>
    </div>
  )
}

function GridCell({
  tab,
  address,
  cell,
}: {
  tab: TabId
  address: string
  cell: LayoutCell | undefined
}) {
  const { engine, selected, selectCell, setInput } = useWorkbook()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const tour = tourTargetsFor(tab, address)
  const isInput = Boolean(cell?.role.startsWith('INPUT'))
  const isFormula = Boolean(cell?.entered.startsWith('='))
  const display = cell ? engine.display(tab, address) : ''
  const selectedHere = selected?.tab === tab && selected.address === address
  const fill = cell?.fill || '#ffffff'
  const navy = fill === '#1b365d'
  const alignRight = Boolean(cell && (/[%$]|#,##0/.test(cell.format) || isFormula) && display !== '')
  const overflowLabel = Boolean(cell && !isInput && display.length > 18)

  const commit = (value: string) => {
    setInput(tab, address, normalizeInput(cell, value))
    setEditing(false)
  }

  return (
    <td
      className={`grid-cell ${navy ? 'navy' : ''} ${isInput ? 'input' : ''} ${isFormula ? 'formula' : ''} ${selectedHere ? 'selected' : ''} ${alignRight ? 'num' : ''} ${overflowLabel ? 'overflow-label' : ''}`}
      style={{ background: fill, width: undefined }}
      data-tour={tour || undefined}
      data-address={address}
      onMouseDown={() => selectCell(tab, address)}
    >
      {isInput && cell?.dropdown.length ? (
        <select
          value={engine.rawInput(tab, address)}
          onChange={(event) => setInput(tab, address, event.target.value)}
          onFocus={() => selectCell(tab, address)}
        >
          <option value="" />
          {cell.dropdown.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ) : isInput ? (
        <input
          value={editing ? draft : display}
          onFocus={() => {
            selectCell(tab, address)
            setDraft(engine.rawInput(tab, address))
            setEditing(true)
          }}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={(event) => commit(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') (event.target as HTMLInputElement).blur()
          }}
        />
      ) : (
        <span>{display}</span>
      )}
    </td>
  )
}

export function MirrorSheet() {
  const { tab, engine } = useWorkbook()
  const layout = SHEET_LAYOUT.tabs.find((item) => item.id === tab)
  const view = VIEW[tab]
  const rows = useMemo(() => Array.from({ length: view.rows }, (_, index) => index + 1), [view.rows])

  if (!layout) return null

  return (
    <div className="sheet-frame mirror-frame">
      <table className="sheet-table mirror-table">
        <colgroup>
          <col style={{ width: 42 }} />
          {view.cols.map((col) => (
            <col key={col} style={{ width: view.widths[col] }} />
          ))}
        </colgroup>
        <thead>
          <tr>
            <th className="corner-header" />
            {view.cols.map((col) => (
              <th key={col} className="col-header" style={{ width: view.widths[col], minWidth: view.widths[col] }}>
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row} className={row <= layout.frozenRows ? 'frozen-row' : undefined}>
              <th className="row-header">{row}</th>
              {view.cols.map((col) => {
                const address = `${col}${row}`
                return <GridCell key={address} tab={tab} address={address} cell={engine.cell(tab, address)} />
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {tab === 'dashboard' && <AssetChart />}
    </div>
  )
}
