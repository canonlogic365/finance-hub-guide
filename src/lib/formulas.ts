import type {
  Account,
  BudgetLine,
  CsvRow,
  Debt,
  Goal,
  HubState,
} from '../types'
import { monthsUntil, yyyyMm } from './format'

export function nperPayoff(balance: number, aprPercent: number, payment: number): number {
  if (balance <= 0) return 0
  if (payment <= 0) return Number.POSITIVE_INFINITY
  const monthlyRate = aprPercent / 100 / 12
  if (monthlyRate === 0) return balance / payment
  if (payment <= balance * monthlyRate) return Number.POSITIVE_INFINITY
  return -Math.log(1 - (monthlyRate * balance) / payment) / Math.log(1 + monthlyRate)
}

export function utilization(debt: Debt): number {
  if (debt.type !== 'Credit Card' || debt.creditLimit <= 0) return 0
  return debt.balance / debt.creditLimit
}

export function avalancheRanks(debts: Debt[]): Record<string, number> {
  const sorted = [...debts].sort((a, b) => b.apr - a.apr || b.balance - a.balance)
  const ranks: Record<string, number> = {}
  sorted.forEach((debt, index) => {
    ranks[debt.id] = index + 1
  })
  return ranks
}

export function sumBudget(lines: BudgetLine[], kind: BudgetLine['kind']): number {
  return lines.filter((line) => line.kind === kind).reduce((sum, line) => sum + line.monthly, 0)
}

export interface BudgetSummary {
  income: number
  fixed: number
  variable: number
  savings: number
  expenses: number
  surplus: number
  leftover: number
  savingsRate: number
  annualIncome: number
  annualFixed: number
  annualVariable: number
  annualSavings: number
  annualSurplus: number
}

export function summarizeBudget(lines: BudgetLine[]): BudgetSummary {
  const income = sumBudget(lines, 'income')
  const fixed = sumBudget(lines, 'fixed')
  const variable = sumBudget(lines, 'variable')
  const savings = sumBudget(lines, 'savings')
  const expenses = fixed + variable
  const surplus = income - expenses
  const leftover = surplus - savings
  return {
    income,
    fixed,
    variable,
    savings,
    expenses,
    surplus,
    leftover,
    savingsRate: income === 0 ? 0 : savings / income,
    annualIncome: income * 12,
    annualFixed: fixed * 12,
    annualVariable: variable * 12,
    annualSavings: savings * 12,
    annualSurplus: surplus * 12,
  }
}

export interface GoalComputed {
  remaining: number
  monthsRemaining: number
  requiredMonthly: number
  funded: number
}

export function computeGoal(goal: Goal): GoalComputed {
  const remaining = Math.max(goal.target - goal.saved, 0)
  const monthsRemaining = monthsUntil(goal.targetDate)
  return {
    remaining,
    monthsRemaining,
    requiredMonthly: remaining / monthsRemaining,
    funded: goal.target === 0 ? 0 : goal.saved / goal.target,
  }
}

export interface CsvComputed {
  netAmount: number
  month: string
}

export function computeCsvRow(row: CsvRow): CsvComputed {
  return {
    netAmount: row.amount,
    month: yyyyMm(row.date),
  }
}

export interface Rollup {
  key: string
  total: number
}

export function csvRollups(rows: CsvRow[]): { byScope: Rollup[]; byCategory: Rollup[] } {
  const scopeMap = new Map<string, number>()
  const categoryMap = new Map<string, number>()
  for (const row of rows) {
    scopeMap.set(row.scope, (scopeMap.get(row.scope) ?? 0) + row.amount)
    categoryMap.set(row.category, (categoryMap.get(row.category) ?? 0) + row.amount)
  }
  const toRollup = (map: Map<string, number>) =>
    [...map.entries()]
      .map(([key, total]) => ({ key, total }))
      .sort((a, b) => a.key.localeCompare(b.key))
  return { byScope: toRollup(scopeMap), byCategory: toRollup(categoryMap) }
}

export interface AccountTotals {
  personalAssets: number
  businessAssets: number
  totalAssets: number
  annualContribTotal: number
  employerContribTotal: number
  plannedCount: number
  plannedNames: string[]
  activeCount: number
}

export function accountTotals(accounts: Account[]): AccountTotals {
  const live = accounts.filter((account) => account.status !== 'Closed')
  const personalAssets = live
    .filter((account) => account.scope === 'Personal')
    .reduce((sum, account) => sum + account.balance, 0)
  const businessAssets = live
    .filter((account) => account.scope === 'Business')
    .reduce((sum, account) => sum + account.balance, 0)
  const planned = accounts.filter((account) => account.status === 'Planned')
  return {
    personalAssets,
    businessAssets,
    totalAssets: personalAssets + businessAssets,
    annualContribTotal: accounts.reduce((sum, account) => sum + account.annualContrib, 0),
    employerContribTotal: accounts.reduce((sum, account) => sum + account.employerContrib, 0),
    plannedCount: planned.length,
    plannedNames: planned.map((account) => account.name),
    activeCount: accounts.filter((account) => account.status === 'Active').length,
  }
}

export interface DebtTotals {
  totalDebts: number
  totalMin: number
  totalTarget: number
  avgUtilization: number
}

export function debtTotals(debts: Debt[]): DebtTotals {
  const cards = debts.filter((debt) => debt.type === 'Credit Card' && debt.creditLimit > 0)
  const cardBalance = cards.reduce((sum, debt) => sum + debt.balance, 0)
  const cardLimit = cards.reduce((sum, debt) => sum + debt.creditLimit, 0)
  return {
    totalDebts: debts.reduce((sum, debt) => sum + debt.balance, 0),
    totalMin: debts.reduce((sum, debt) => sum + debt.minPayment, 0),
    totalTarget: debts.reduce((sum, debt) => sum + debt.targetPayment, 0),
    avgUtilization: cardLimit === 0 ? 0 : cardBalance / cardLimit,
  }
}

export interface AssetSlice {
  label: string
  value: number
  color: string
}

export function assetBreakdown(accounts: Account[]): AssetSlice[] {
  const colors: Record<string, string> = {
    Retirement: '#1B365D',
    Health: '#0F9D58',
    Cash: '#4285F4',
    Other: '#F4B400',
  }
  const map = new Map<string, number>()
  for (const account of accounts) {
    if (account.status === 'Closed') continue
    map.set(account.category, (map.get(account.category) ?? 0) + account.balance)
  }
  return [...map.entries()].map(([label, value]) => ({
    label,
    value,
    color: colors[label] ?? colors.Other,
  }))
}

export interface HubComputed {
  accounts: AccountTotals
  debts: DebtTotals
  personal: BudgetSummary
  business: BudgetSummary
  netWorth: number
  monthlyNetCashFlow: number
  personalSavingsRate: number
  checklistDone: number
  checklistPct: number
  plannedLabel: string
  goals: Array<Goal & GoalComputed>
  csv: ReturnType<typeof csvRollups>
  breakdown: AssetSlice[]
  ranks: Record<string, number>
}

export function computeHub(state: HubState): HubComputed {
  const accounts = accountTotals(state.accounts)
  const debts = debtTotals(state.debts)
  const personal = summarizeBudget(state.personalBudget)
  const business = summarizeBudget(state.businessBudget)
  const checklistDone = state.checklist.filter((item) => item.status === 'Done').length
  const plannedLabel =
    accounts.plannedCount === 0
      ? '0 Planned'
      : `${accounts.plannedCount} Planned: ${accounts.plannedNames.join(', ')}`

  return {
    accounts,
    debts,
    personal,
    business,
    netWorth: accounts.totalAssets - debts.totalDebts,
    monthlyNetCashFlow: personal.leftover + business.leftover,
    personalSavingsRate: personal.savingsRate,
    checklistDone,
    checklistPct: state.checklist.length === 0 ? 0 : checklistDone / state.checklist.length,
    plannedLabel,
    goals: state.goals.map((goal) => ({ ...goal, ...computeGoal(goal) })),
    csv: csvRollups(state.csvRows),
    breakdown: assetBreakdown(state.accounts),
    ranks: avalancheRanks(state.debts),
  }
}
