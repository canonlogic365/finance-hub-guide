import layout from '../data/sheetLayout.json'
import type { TabId } from '../types'

export interface LayoutCell {
  address: string
  col: string
  row: number
  entered: string
  fill: string
  role: string
  format: string
  dropdown: string[]
}

export interface LayoutTab {
  id: TabId
  name: string
  frozenRows: number
  colWidths: Record<string, number>
  rowHeight: number
  maxRow: number
  maxCol: number
  cells: Record<string, LayoutCell>
}

export const SHEET_LAYOUT = layout as unknown as { tabs: LayoutTab[] }

export const TAB_BY_NAME: Record<string, TabId> = Object.fromEntries(
  SHEET_LAYOUT.tabs.map((tab) => [tab.name, tab.id]),
) as Record<string, TabId>

export type InputMap = Record<TabId, Record<string, string>>

const TODAY_SERIAL = dateToSerial('2026-12-25')

export function dateToSerial(iso: string): number {
  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!match) return Number.NaN
  const utc = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  const epoch = Date.UTC(1899, 11, 30)
  return Math.round((utc - epoch) / 86400000)
}

export function serialToDate(serial: number): string {
  const epoch = Date.UTC(1899, 11, 30)
  const date = new Date(epoch + serial * 86400000)
  const y = date.getUTCFullYear()
  const m = String(date.getUTCMonth() + 1).padStart(2, '0')
  const d = String(date.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function colToIndex(col: string): number {
  let n = 0
  for (const ch of col) n = n * 26 + (ch.charCodeAt(0) - 64)
  return n
}

function indexToCol(n: number): string {
  let s = ''
  let value = n
  while (value > 0) {
    const rem = (value - 1) % 26
    s = String.fromCharCode(65 + rem) + s
    value = Math.floor((value - 1) / 26)
  }
  return s
}

function parseAddress(address: string): { col: string; row: number } {
  const match = address.replace(/\$/g, '').match(/^([A-Z]+)(\d+)$/)
  if (!match) throw new Error(`Bad address ${address}`)
  return { col: match[1], row: Number(match[2]) }
}

type Scalar = string | number | boolean
type Value = Scalar | Scalar[] | Scalar[][]

class SheetError extends Error {}

function isBlank(value: Value): boolean {
  return value === '' || value === null || value === undefined
}

function toNumber(value: Value): number {
  if (Array.isArray(value)) return toNumber(value[0] as Value)
  if (typeof value === 'number') return value
  if (typeof value === 'boolean') return value ? 1 : 0
  if (value === '' || value == null) return 0
  const text = String(value).trim()
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return dateToSerial(text)
  const cleaned = text.replace(/[$,%\s]/g, '')
  const n = Number(cleaned)
  if (!Number.isFinite(n)) throw new SheetError('#VALUE!')
  if (text.includes('%')) return n / 100
  return n
}

function toText(value: Value): string {
  if (Array.isArray(value)) return toText(value[0] as Value)
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE'
  if (typeof value === 'number') return String(value)
  return value == null ? '' : String(value)
}

function flatten(value: Value): Scalar[] {
  if (!Array.isArray(value)) return [value]
  return value.flatMap((item) => (Array.isArray(item) ? item : [item]))
}

function truthy(value: Value): boolean {
  if (typeof value === 'boolean') return value
  if (typeof value === 'number') return value !== 0
  if (Array.isArray(value)) return truthy(value[0] as Value)
  return String(value).toUpperCase() === 'TRUE'
}

export class WorkbookEngine {
  private cache = new Map<string, Value>()
  private visiting = new Set<string>()
  private inputs: InputMap

  constructor(inputs: InputMap) {
    this.inputs = inputs
  }

  tab(id: TabId): LayoutTab {
    const found = SHEET_LAYOUT.tabs.find((tab) => tab.id === id)
    if (!found) throw new Error(`Missing tab ${id}`)
    return found
  }

  cell(tabId: TabId, address: string): LayoutCell | undefined {
    return this.tab(tabId).cells[address]
  }

  rawInput(tabId: TabId, address: string): string {
    const edited = this.inputs[tabId]?.[address]
    if (edited !== undefined) return edited
    const cell = this.cell(tabId, address)
    if (!cell) return ''
    if (cell.entered.startsWith('=')) return ''
    if (cell.format === 'yyyy-mm-dd' && /^\d+$/.test(cell.entered)) {
      return serialToDate(Number(cell.entered))
    }
    return cell.entered
  }

  display(tabId: TabId, address: string): string {
    const cell = this.cell(tabId, address)
    if (!cell) return ''
    if (!cell.entered.startsWith('=') && cell.role !== 'FORMULA') {
      const raw = this.rawInput(tabId, address)
      return formatValue(raw, cell.format)
    }
    try {
      const value = this.value(tabId, address)
      if (isBlank(value)) return ''
      return formatValue(value, cell.format)
    } catch {
      return '#ERR'
    }
  }

  formulaText(tabId: TabId, address: string): string {
    const cell = this.cell(tabId, address)
    if (!cell) return ''
    if (cell.entered.startsWith('=')) return cell.entered
    return this.rawInput(tabId, address)
  }

  value(tabId: TabId, address: string): Value {
    const key = `${tabId}!${address}`
    if (this.cache.has(key)) return this.cache.get(key) as Value
    if (this.visiting.has(key)) throw new SheetError('#CYCLE')
    this.visiting.add(key)
    try {
      const cell = this.cell(tabId, address)
      let result: Value = ''
      if (cell?.entered.startsWith('=')) {
        result = evaluateFormula(cell.entered.slice(1), tabId, this)
      } else {
        const raw = this.rawInput(tabId, address)
        if (raw === '') result = ''
        else if (cell?.format === 'yyyy-mm-dd') result = dateToSerial(raw)
        else if (cell && /[%$]|#,##0/.test(cell.format) && raw !== '' && Number.isFinite(Number(raw))) {
          result = Number(raw)
        } else if (raw !== '' && Number.isFinite(Number(raw)) && cell?.role.includes('INPUT')) {
          result = Number(raw)
        } else result = raw
      }
      this.cache.set(key, result)
      return result
    } finally {
      this.visiting.delete(key)
    }
  }

  range(tabId: TabId, start: string, end: string): Scalar[] {
    const a = parseAddress(start)
    const b = parseAddress(end)
    const c1 = Math.min(colToIndex(a.col), colToIndex(b.col))
    const c2 = Math.max(colToIndex(a.col), colToIndex(b.col))
    const r1 = Math.min(a.row, b.row)
    const r2 = Math.max(a.row, b.row)
    const values: Scalar[] = []
    for (let row = r1; row <= r2; row++) {
      for (let col = c1; col <= c2; col++) {
        const value = this.value(tabId, `${indexToCol(col)}${row}`)
        values.push(Array.isArray(value) ? (value[0] as Scalar) : (value as Scalar))
      }
    }
    return values
  }
}

function formatValue(value: Value, format: string): string {
  if (isBlank(value)) return ''
  if (format === 'yyyy-mm-dd') {
    const serial = typeof value === 'number' ? value : dateToSerial(String(value))
    return Number.isFinite(serial) ? serialToDate(serial) : String(value)
  }
  if (format.includes('%')) {
    const n = toNumber(value)
    const digits = format.includes('0.00') ? 2 : format.includes('0.0') ? 1 : 0
    return `${(n * 100).toFixed(digits)}%`
  }
  if (format.includes('$')) {
    const n = toNumber(value)
    const digits = format.includes('.00') ? 2 : 0
    const abs = Math.abs(n).toLocaleString('en-US', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    })
    return n < 0 ? `-$${abs}` : `$${abs}`
  }
  if (format.includes('#,##0')) {
    return toNumber(value).toLocaleString('en-US')
  }
  if (typeof value === 'number') {
    return Number.isInteger(value) ? String(value) : String(Math.round(value * 100) / 100)
  }
  return toText(value)
}

function evaluateFormula(source: string, tabId: TabId, engine: WorkbookEngine): Value {
  const parser = new Parser(source, tabId, engine)
  const value = parser.parseExpression()
  parser.expectEnd()
  return value
}

class Parser {
  private i = 0
  private source: string
  private tabId: TabId
  private engine: WorkbookEngine

  constructor(source: string, tabId: TabId, engine: WorkbookEngine) {
    this.source = source
    this.tabId = tabId
    this.engine = engine
  }

  parseExpression(): Value {
    return this.parseComparison()
  }

  expectEnd() {
    this.skip()
    if (this.i < this.source.length) throw new SheetError('#ERROR')
  }

  private parseComparison(): Value {
    let left = this.parseConcat()
    this.skip()
    const op = this.matchOp(['<>', '>=', '<=', '=', '>', '<'])
    if (!op) return left
    const right = this.parseConcat()
    if (Array.isArray(left) || Array.isArray(right)) {
      const leftItems = flatten(left)
      const rightItems = flatten(right)
      const size = Math.max(leftItems.length, rightItems.length)
      const out: boolean[] = []
      for (let i = 0; i < size; i++) {
        const cmp = compare(leftItems[i] ?? leftItems[0] ?? '', rightItems[i] ?? rightItems[0] ?? '')
        out.push(applyCompare(op, cmp))
      }
      return out
    }
    return applyCompare(op, compare(left, right))
  }

  private parseConcat(): Value {
    let left = this.parseAdd()
    this.skip()
    while (this.peek() === '&') {
      this.i += 1
      const right = this.parseAdd()
      left = toText(left) + toText(right)
      this.skip()
    }
    return left
  }

  private parseAdd(): Value {
    let left = this.parseMul()
    this.skip()
    while (this.peek() === '+' || this.peek() === '-') {
      const op = this.peek()
      this.i += 1
      const right = this.parseMul()
      left = op === '+' ? toNumber(left) + toNumber(right) : toNumber(left) - toNumber(right)
      this.skip()
    }
    return left
  }

  private parseMul(): Value {
    let left = this.parseUnary()
    this.skip()
    while (this.peek() === '*' || this.peek() === '/') {
      const op = this.peek()
      this.i += 1
      const right = this.parseUnary()
      if (op === '/') {
        const denom = toNumber(right)
        if (denom === 0) throw new SheetError('#DIV/0!')
        left = toNumber(left) / denom
      } else left = toNumber(left) * toNumber(right)
      this.skip()
    }
    return left
  }

  private parseUnary(): Value {
    this.skip()
    if (this.peek() === '+') {
      this.i += 1
      return this.parseUnary()
    }
    if (this.peek() === '-') {
      this.i += 1
      return -toNumber(this.parseUnary())
    }
    return this.parsePrimary()
  }

  private parsePrimary(): Value {
    this.skip()
    const ch = this.peek()
    if (ch === '(') {
      this.i += 1
      const value = this.parseExpression()
      this.skip()
      if (this.peek() !== ')') throw new SheetError('#ERROR')
      this.i += 1
      return value
    }
    if (ch === '"') return this.parseString()
    if (ch === "'") return this.parseQuotedSheetRef()
    if (/[0-9.]/.test(ch)) return this.parseNumber()
    if (ch === '$' || /[A-Za-z]/.test(ch)) return this.parseName()
    throw new SheetError('#ERROR')
  }

  private parseString(): string {
    this.i += 1
    let out = ''
    while (this.i < this.source.length) {
      const ch = this.source[this.i]
      if (ch === '"') {
        if (this.source[this.i + 1] === '"') {
          out += '"'
          this.i += 2
          continue
        }
        this.i += 1
        return out
      }
      out += ch
      this.i += 1
    }
    throw new SheetError('#ERROR')
  }

  private parseNumber(): number {
    const start = this.i
    while (/[0-9.]/.test(this.peek())) this.i += 1
    return Number(this.source.slice(start, this.i))
  }

  private parseQuotedSheetRef(): Value {
    this.i += 1
    let name = ''
    while (this.i < this.source.length && this.source[this.i] !== "'") {
      name += this.source[this.i]
      this.i += 1
    }
    this.i += 1
    if (this.peek() !== '!') throw new SheetError('#REF!')
    this.i += 1
    const tab = TAB_BY_NAME[name]
    if (!tab) throw new SheetError('#REF!')
    return this.parseRefTail(tab)
  }

  private parseName(): Value {
    const start = this.i
    while (/[A-Za-z0-9_.$]/.test(this.peek())) this.i += 1
    const name = this.source.slice(start, this.i)
    this.skip()
    if (this.peek() === '(') return this.parseCall(name.toUpperCase())
    if (this.peek() === '!') {
      this.i += 1
      const tab = TAB_BY_NAME[name]
      if (!tab) throw new SheetError('#REF!')
      return this.parseRefTail(tab)
    }
    if (/^\$?[A-Z]+\$?[0-9]+$/i.test(name)) {
      return this.parseRefTail(this.tabId, name)
    }
    if (name.toUpperCase() === 'TRUE') return true
    if (name.toUpperCase() === 'FALSE') return false
    throw new SheetError('#NAME?')
  }

  private parseRefTail(tab: TabId, already?: string): Value {
    const start = already ?? this.readRefToken()
    this.skip()
    if (this.peek() === ':') {
      this.i += 1
      const end = this.readRefToken()
      return this.engine.range(tab, start, end)
    }
    return this.engine.value(tab, start.replace(/\$/g, ''))
  }

  private readRefToken(): string {
    this.skip()
    const start = this.i
    while (/[A-Za-z0-9$]/.test(this.peek())) this.i += 1
    return this.source.slice(start, this.i)
  }

  private parseCall(name: string): Value {
    this.i += 1
    if (name === 'IFERROR') {
      let value: Value = ''
      let failed = false
      try {
        value = this.parseExpression()
      } catch {
        failed = true
      }
      this.skip()
      let fallback: Value = ''
      if (this.peek() === ',') {
        this.i += 1
        fallback = this.parseExpression()
      }
      this.skip()
      if (this.peek() !== ')') throw new SheetError('#ERROR')
      this.i += 1
      return failed ? fallback : value
    }
    const args: Value[] = []
    this.skip()
    if (this.peek() !== ')') {
      args.push(this.parseExpression())
      this.skip()
      while (this.peek() === ',') {
        this.i += 1
        args.push(this.parseExpression())
        this.skip()
      }
    }
    if (this.peek() !== ')') throw new SheetError('#ERROR')
    this.i += 1
    return callFunction(name, args)
  }

  private matchOp(ops: string[]): string | null {
    for (const op of ops) {
      if (this.source.startsWith(op, this.i)) {
        this.i += op.length
        return op
      }
    }
    return null
  }

  private peek(): string {
    return this.source[this.i] ?? ''
  }

  private skip() {
    while (this.source[this.i] === ' ') this.i += 1
  }
}

function applyCompare(op: string, cmp: number): boolean {
  if (op === '=') return cmp === 0
  if (op === '<>') return cmp !== 0
  if (op === '>') return cmp > 0
  if (op === '<') return cmp < 0
  if (op === '>=') return cmp >= 0
  return cmp <= 0
}

function compare(left: Value, right: Value): number {
  const leftBlank = left === '' || left == null
  const rightBlank = right === '' || right == null
  const ln = leftBlank ? (typeof right === 'number' ? 0 : null) : maybeNumber(left)
  const rn = rightBlank ? (typeof left === 'number' || leftBlank ? 0 : null) : maybeNumber(right)
  if (ln != null && rn != null) return ln === rn ? 0 : ln > rn ? 1 : -1
  const lt = toText(left)
  const rt = toText(right)
  return lt === rt ? 0 : lt > rt ? 1 : -1
}

function maybeNumber(value: Value): number | null {
  if (typeof value === 'number') return value
  if (typeof value === 'boolean') return value ? 1 : 0
  if (typeof value === 'string' && value !== '' && Number.isFinite(Number(value))) return Number(value)
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return dateToSerial(value)
  return null
}

function matchesCriteria(value: Scalar, criteria: Value): boolean {
  const crit = toText(criteria)
  const ops = ['<>', '>=', '<=', '>', '<', '=']
  for (const op of ops) {
    if (crit.startsWith(op)) {
      const rhs = crit.slice(op.length)
      const cmp = compare(value, Number.isFinite(Number(rhs)) && rhs !== '' ? Number(rhs) : rhs)
      if (op === '<>') return cmp !== 0
      if (op === '>=') return cmp >= 0
      if (op === '<=') return cmp <= 0
      if (op === '>') return cmp > 0
      if (op === '<') return cmp < 0
      return cmp === 0
    }
  }
  return compare(value, criteria) === 0
}

function callFunction(name: string, args: Value[]): Value {
  switch (name) {
    case 'SUM':
      return args.flatMap(flatten).reduce<number>((sum, item) => sum + (item === '' ? 0 : toNumber(item)), 0)
    case 'SUMIFS': {
      const sumRange = flatten(args[0])
      let total = 0
      for (let i = 0; i < sumRange.length; i++) {
        let ok = true
        for (let c = 1; c < args.length; c += 2) {
          const range = flatten(args[c])
          if (!matchesCriteria(range[i] ?? '', args[c + 1])) ok = false
        }
        if (ok) total += sumRange[i] === '' ? 0 : toNumber(sumRange[i])
      }
      return total
    }
    case 'COUNTIF': {
      const range = flatten(args[0])
      return range.filter((item) => matchesCriteria(item, args[1])).length
    }
    case 'COUNTIFS': {
      const first = flatten(args[0])
      let count = 0
      for (let i = 0; i < first.length; i++) {
        let ok = true
        for (let c = 0; c < args.length; c += 2) {
          const range = flatten(args[c])
          if (!matchesCriteria(range[i] ?? '', args[c + 1])) ok = false
        }
        if (ok) count += 1
      }
      return count
    }
    case 'COUNTA':
      return args.flatMap(flatten).filter((item) => item !== '' && item != null).length
    case 'IF':
      return truthy(args[0]) ? (args[1] ?? true) : (args[2] ?? false)
    case 'IFERROR':
      try {
        const value = args[0]
        if (typeof value === 'number' && !Number.isFinite(value)) return args[1]
        return value
      } catch {
        return args[1]
      }
    case 'OR':
      return args.some((arg) => truthy(arg))
    case 'AND':
      return args.every((arg) => truthy(arg))
    case 'N': {
      const value = args[0]
      if (value === '' || value == null) return 0
      try {
        return toNumber(value)
      } catch {
        return 0
      }
    }
    case 'MAX':
      return Math.max(...args.flatMap(flatten).map((item) => (item === '' ? 0 : toNumber(item))))
    case 'ROUND': {
      const digits = args[1] == null ? 0 : toNumber(args[1])
      const factor = 10 ** digits
      return Math.round(toNumber(args[0]) * factor) / factor
    }
    case 'ROUNDUP': {
      const digits = args[1] == null ? 0 : toNumber(args[1])
      const factor = 10 ** digits
      const n = toNumber(args[0])
      return (n >= 0 ? Math.ceil(n * factor) : Math.floor(n * factor)) / factor
    }
    case 'NPER': {
      const rate = toNumber(args[0])
      const pmt = toNumber(args[1])
      const pv = toNumber(args[2])
      if (rate === 0) {
        if (pmt === 0) throw new SheetError('#NUM!')
        return -pv / pmt
      }
      const ratio = pmt / (pmt + pv * rate)
      if (ratio <= 0) throw new SheetError('#NUM!')
      return Math.log(ratio) / Math.log(1 + rate)
    }
    case 'TEXT': {
      const serial = toNumber(args[0])
      const pattern = toText(args[1])
      const iso = serialToDate(serial)
      if (pattern === 'yyyy-mm') return iso.slice(0, 7)
      return iso
    }
    case 'TODAY':
      return TODAY_SERIAL
    case 'FILTER': {
      const values = flatten(args[0])
      const flags = flatten(args[1])
      const picked = values.filter((_, index) => truthy(flags[index]))
      if (picked.length === 0) throw new SheetError('#N/A')
      return picked
    }
    case 'JOIN': {
      const delim = toText(args[0])
      return args.slice(1).flatMap(flatten).map(toText).filter(Boolean).join(delim)
    }
    default:
      throw new SheetError('#NAME?')
  }
}
