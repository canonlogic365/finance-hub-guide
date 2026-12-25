import fs from 'node:fs'
import path from 'node:path'

const source = '/home/ubuntu/.cursor/projects/workspace/uploads/sheet-exact-layout_6e7c.md'
const text = fs.readFileSync(source, 'utf8')
const lines = text.split('\n')

const tabIds = {
  'Big Look Dashboard': 'dashboard',
  'Sit-Down Intake': 'intake',
  Accounts: 'accounts',
  'Debts & Paydown': 'debts',
  'Budget & Cash Flow': 'budget',
  '1-3 Year Goals': 'goals',
  'CSV Import Staging': 'csv',
  'Advisor Review & Tax': 'advisor',
}

function colIndex(letter) {
  let n = 0
  for (const ch of letter) n = n * 26 + (ch.charCodeAt(0) - 64)
  return n
}

function colLetter(n) {
  let s = ''
  while (n > 0) {
    const rem = (n - 1) % 26
    s = String.fromCharCode(65 + rem) + s
    n = Math.floor((n - 1) / 26)
  }
  return s
}

function splitRow(line) {
  const parts = []
  let cur = ''
  let inCode = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '`') {
      inCode = !inCode
      cur += ch
      continue
    }
    if (ch === '|' && !inCode) {
      parts.push(cur.trim())
      cur = ''
      continue
    }
    cur += ch
  }
  parts.push(cur.trim())
  return parts.slice(1, -1)
}

function uncode(value) {
  const trimmed = value.trim()
  if (trimmed.startsWith('`') && trimmed.endsWith('`')) return trimmed.slice(1, -1)
  return trimmed
}

const tabs = []
let current = null

for (const line of lines) {
  const tabMatch = line.match(/^## Tab: (.+)$/)
  if (tabMatch) {
    const name = tabMatch[1].trim()
    current = {
      id: tabIds[name],
      name,
      frozenRows: 0,
      colWidths: {},
      rowHeight: 21,
      maxRow: 1,
      maxCol: 1,
      cells: {},
    }
    tabs.push(current)
    continue
  }
  if (!current) continue
  const frozen = line.match(/Frozen rows:\s*(\d+)/)
  if (frozen) current.frozenRows = Number(frozen[1])
  const widths = line.match(/Column widths \(px\):\s*(.+)$/)
  if (widths) {
    for (const part of widths[1].split(',')) {
      const m = part.trim().match(/^([A-Z]+)=(\d+)/)
      if (m) current.colWidths[m[1]] = Number(m[2])
    }
  }
  if (!line.startsWith('| ') || line.startsWith('| Cell') || line.startsWith('|---')) continue
  const cols = splitRow(line)
  if (cols.length < 9) continue
  const address = cols[0]
  if (!/^[A-Z]+\d+$/.test(address)) continue
  const entered = uncode(cols[3]).replaceAll('\u2014', ' - ')
  const fill = cols[5]
  const role = cols[6]
  const format = cols[7]
  const dropdown = cols[8]
  const col = cols[1]
  const row = Number(cols[2])
  current.maxRow = Math.max(current.maxRow, row)
  current.maxCol = Math.max(current.maxCol, colIndex(col))
  const cell = {
    address,
    col,
    row,
    entered,
    fill: fill || '',
    role,
    format: format || '',
    dropdown: dropdown.startsWith('ONE_OF_LIST:')
      ? dropdown.replace('ONE_OF_LIST:', '').split('/').map((item) => item.trim()).filter(Boolean)
      : [],
  }
  current.cells[address] = cell
}

const csv = tabs.find((tab) => tab.id === 'csv')
if (csv) {
  for (let row = 21; row <= 109; row++) {
    for (const col of ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I']) {
      const address = `${col}${row}`
      const template = csv.cells[`${col}20`]
      const entered =
        col === 'H'
          ? `=IF(AND(F${row}="",G${row}=""),"",N(F${row})-N(G${row}))`
          : col === 'I'
            ? `=IF(A${row}="","",TEXT(A${row},"yyyy-mm"))`
            : ''
      csv.cells[address] = {
        ...template,
        address,
        col,
        row,
        entered,
      }
    }
    csv.maxRow = 109
  }
}

const out = {
  tabs: tabs.map((tab) => ({
    ...tab,
    colWidths: Object.fromEntries(
      Array.from({ length: tab.maxCol }, (_, i) => {
        const letter = colLetter(i + 1)
        return [letter, tab.colWidths[letter] ?? 100]
      }),
    ),
  })),
}

for (const tab of out.tabs) {
  for (const cell of Object.values(tab.cells)) {
    if (typeof cell.entered === 'string') cell.entered = cell.entered.replaceAll('\u2014', ' - ')
  }
}

const dest = path.resolve('src/data/sheetLayout.json')
fs.mkdirSync(path.dirname(dest), { recursive: true })
fs.writeFileSync(dest, JSON.stringify(out))
console.log(
  out.tabs
    .map((tab) => `${tab.name}: ${Object.keys(tab.cells).length} cells, rows ${tab.maxRow}, cols ${tab.maxCol}`)
    .join('\n'),
)
