export function money(value: number, digits = 2): string {
  const abs = Math.abs(value)
  const formatted = abs.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
  return value < 0 ? `-${formatted}` : formatted
}

export function pct(value: number, digits = 1): string {
  if (!Number.isFinite(value)) return '—'
  return `${(value * 100).toFixed(digits)}%`
}

export function pctPoints(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return '—'
  return `${value.toFixed(digits)}%`
}

export function num(value: number, digits = 1): string {
  if (!Number.isFinite(value)) return '—'
  return value.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}

export function parseNumber(raw: string): number {
  const cleaned = raw.replace(/[$,%\s]/g, '')
  const parsed = Number(cleaned)
  return Number.isFinite(parsed) ? parsed : 0
}

export function colLetter(index: number): string {
  let n = index
  let label = ''
  while (n >= 0) {
    label = String.fromCharCode((n % 26) + 65) + label
    n = Math.floor(n / 26) - 1
  }
  return label
}

export function monthsUntil(targetDate: string, asOf = new Date('2026-12-25')): number {
  const target = new Date(`${targetDate}T00:00:00`)
  const months =
    (target.getFullYear() - asOf.getFullYear()) * 12 + (target.getMonth() - asOf.getMonth())
  return Math.max(months, 1)
}

export function yyyyMm(date: string): string {
  if (!date || date.length < 7) return ''
  return date.slice(0, 7)
}
