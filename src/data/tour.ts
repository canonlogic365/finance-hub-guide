import type { TabId } from '../types'

export interface TourStep {
  id: string
  tab: TabId
  target: string
  focus: string
  title: string
  status: string
  body: string
}

export const TOUR_STEPS: TourStep[] = [
  {
    id: 'golden-rule',
    tab: 'accounts',
    target: 'tour-golden-rule',
    focus: 'J7',
    title: 'The 1 Golden Rule',
    status: 'Overview',
    body: 'Light-blue cells are safe to type in. White cells, such as Annual Contrib Total in column J, are formulas. Leave formula cells alone. If anything looks off, Google Sheets Version History can undo a mistake.',
  },
  {
    id: 'intake-profile',
    tab: 'intake',
    target: 'tour-intake-profile',
    focus: 'B8',
    title: 'Start with Profile and Tax Info',
    status: 'Safe to Edit (Light Blue)',
    body: 'Section A sits in rows 6 through 12. Capture filing status, take-home pay, business info, and whether check-ins are monthly or quarterly.',
  },
  {
    id: 'intake-checklist',
    tab: 'intake',
    target: 'tour-intake-checklist',
    focus: 'D14',
    title: 'Work the 10-Item Checklist',
    status: 'Safe to Edit (Light Blue)',
    body: 'Checklist status lives in C16:C25. Cell D14 is the completion formula, so the percent updates as each Status changes.',
  },
  {
    id: 'accounts-scope',
    tab: 'accounts',
    target: 'tour-accounts-scope',
    focus: 'E11',
    title: 'Personal vs. Business and Status',
    status: 'Safe to Edit (Light Blue)',
    body: 'Scope is column C and Status is column E. Keep Personal and Business separate, and leave the Roth IRA marked Planned until it is open.',
  },
  {
    id: 'accounts-balances',
    tab: 'accounts',
    target: 'tour-accounts-balances',
    focus: 'F7',
    title: 'Updating Balances',
    status: 'Safe to Edit (Light Blue)',
    body: 'Balances are the light-blue cells in column F, rows 7 through 13. The HSA keeps its $1,000 employer contribution, and both HYSA rows stay at 4.50%. Edit a sample balance and watch the totals move.',
  },
  {
    id: 'debts-plan',
    tab: 'debts',
    target: 'tour-debts-plan',
    focus: 'J7',
    title: 'Build the Paydown Plan',
    status: 'Safe to Edit (Light Blue)',
    body: 'Enter balance, APR, and target payment in the light-blue cells. Utilization % is column G, payoff months are column J, and Avalanche Priority Rank is column K.',
  },
  {
    id: 'budget-surplus',
    tab: 'budget',
    target: 'tour-budget-surplus',
    focus: 'D24',
    title: 'See Your Monthly Surplus',
    status: 'Auto-Formula (Hands Off)',
    body: 'Personal cash flow is rows 8 through 24. Cell D24 is Personal Net Monthly Surplus, and the KPI row at the top pulls those results automatically.',
  },
  {
    id: 'goals-car',
    tab: 'goals',
    target: 'tour-goals-car',
    focus: 'I7',
    title: 'Car Goal and Other Milestones',
    status: 'Safe to Edit (Light Blue)',
    body: 'Buy a Car is row 7. Target amount and current saved are light-blue. Required Monthly Savings in I7 and % Funded in J7 are formulas.',
  },
  {
    id: 'csv-paste',
    tab: 'csv',
    target: 'tour-csv-paste',
    focus: 'H10',
    title: 'Paste Bank Exports Here',
    status: 'Safe to Edit (Light Blue)',
    body: 'Paste exports into columns A through G starting at row 10. Column H calculates Net Amount and column I calculates Month. The rollup in rows 4 through 7 updates from those rows.',
  },
  {
    id: 'dashboard-kpis',
    tab: 'dashboard',
    target: 'tour-dashboard-kpis',
    focus: 'A5',
    title: 'KPIs and Asset Chart',
    status: 'Auto-Formula (Hands Off)',
    body: 'KPI values sit in A5:F5. The asset breakdown is A7:D15, and the Active Assets by Category chart is anchored at E7. These figures come from the other tabs.',
  },
  {
    id: 'dashboard-history',
    tab: 'dashboard',
    target: 'tour-dashboard-history',
    focus: 'E25',
    title: 'Net Worth History',
    status: 'Safe to Edit (Light Blue)',
    body: 'Snapshot inputs are the light-blue cells in columns A through D and G. Net Worth in column E and Change vs. Prior in column F calculate from those inputs.',
  },
  {
    id: 'advisor-review',
    tab: 'advisor',
    target: 'tour-advisor-review',
    focus: 'G6',
    title: 'Check-Ins and Notes',
    status: 'Safe to Edit (Light Blue)',
    body: 'The review log is rows 6 through 18. The three starter items use next review date 2027-01-25. The tax quick reference starts at row 20.',
  },
]

export const TOUR_RANGES: Record<string, { tab: TabId; cells: string[] }> = {
  'tour-golden-rule': { tab: 'accounts', cells: expand('F7:J9') },
  'tour-intake-profile': { tab: 'intake', cells: expand('A6:C12') },
  'tour-intake-checklist': { tab: 'intake', cells: expand('A14:D25') },
  'tour-accounts-scope': { tab: 'accounts', cells: expand('C6:E13') },
  'tour-accounts-balances': { tab: 'accounts', cells: expand('F6:F13') },
  'tour-debts-plan': { tab: 'debts', cells: expand('A6:K9') },
  'tour-budget-surplus': { tab: 'budget', cells: [...expand('A3:F4'), ...expand('A24:D24')] },
  'tour-goals-car': { tab: 'goals', cells: expand('A6:J7') },
  'tour-csv-paste': { tab: 'csv', cells: [...expand('A4:E7'), ...expand('A9:I15')] },
  'tour-dashboard-kpis': { tab: 'dashboard', cells: [...expand('A4:F5'), ...expand('A7:D15'), 'CHART'] },
  'tour-dashboard-history': { tab: 'dashboard', cells: expand('A23:G27') },
  'tour-advisor-review': { tab: 'advisor', cells: expand('A4:G8') },
}

function expand(range: string): string[] {
  const [start, end] = range.split(':')
  const parse = (address: string) => {
    const match = address.match(/^([A-Z]+)(\d+)$/)
    if (!match) throw new Error(address)
    let col = 0
    for (const ch of match[1]) col = col * 26 + (ch.charCodeAt(0) - 64)
    return { col, row: Number(match[2]) }
  }
  const a = parse(start)
  const b = parse(end ?? start)
  const cells: string[] = []
  for (let row = Math.min(a.row, b.row); row <= Math.max(a.row, b.row); row++) {
    for (let col = Math.min(a.col, b.col); col <= Math.max(a.col, b.col); col++) {
      let n = col
      let letter = ''
      while (n > 0) {
        const rem = (n - 1) % 26
        letter = String.fromCharCode(65 + rem) + letter
        n = Math.floor((n - 1) / 26)
      }
      cells.push(`${letter}${row}`)
    }
  }
  return cells
}

export function tourTargetsFor(tab: TabId, address: string): string {
  return Object.entries(TOUR_RANGES)
    .filter(([, range]) => range.tab === tab && range.cells.includes(address))
    .map(([id]) => id)
    .join(' ')
}
