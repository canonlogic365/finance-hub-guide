export const TAB_IDS = [
  'dashboard',
  'intake',
  'accounts',
  'debts',
  'budget',
  'goals',
  'csv',
  'advisor',
] as const

export type TabId = (typeof TAB_IDS)[number]

export const TAB_LABELS: Record<TabId, string> = {
  dashboard: 'Big Look Dashboard',
  intake: 'Sit-Down Intake',
  accounts: 'Accounts',
  debts: 'Debts & Paydown',
  budget: 'Budget & Cash Flow',
  goals: '1-3 Year Goals',
  csv: 'CSV Import Staging',
  advisor: 'Advisor Review & Tax',
}

export type FilingStatus =
  | 'Single'
  | 'Married Filing Jointly'
  | 'Married Filing Separately'
  | 'Head of Household'

export type ReviewCadence = 'Monthly' | 'Quarterly'
export type ChecklistStatus = 'Not Started' | 'In Progress' | 'Done'
export type AccountScope = 'Personal' | 'Business'
export type AccountStatus = 'Active' | 'Planned' | 'Closed'
export type ReviewCategory = 'Tax' | 'Accounts' | 'Debts' | 'Budget' | 'Goals' | 'Admin'
export type ReviewOwner = 'Sample Client' | 'Advisor' | 'Together'
export type ReviewStatus = 'Open' | 'In Progress' | 'Done'
export type CsvScope = 'Personal' | 'Business'
export type BudgetKind = 'income' | 'fixed' | 'variable' | 'savings'

export type CellKind = 'input' | 'formula' | 'label' | 'header'

export interface SelectedCell {
  address: string
  kind: CellKind
  formula?: string
  raw: string
}

export interface IntakeProfile {
  clientName: string
  filingStatus: FilingStatus
  reviewCadence: ReviewCadence
  takeHomePay: number
  businessName: string
  businessType: string
  state: string
  notes: string
}

export interface ChecklistItem {
  id: string
  item: string
  status: ChecklistStatus
}

export interface Account {
  id: string
  name: string
  scope: AccountScope
  category: string
  status: AccountStatus
  balance: number
  apy: number
  annualContrib: number
  employerContrib: number
  notes: string
}

export interface Debt {
  id: string
  name: string
  type: 'Credit Card' | 'Loan'
  balance: number
  apr: number
  creditLimit: number
  minPayment: number
  targetPayment: number
}

export interface BudgetLine {
  id: string
  label: string
  kind: BudgetKind
  monthly: number
}

export interface Goal {
  id: string
  name: string
  horizon: '1-Year' | '2-Year' | '3-Year'
  target: number
  saved: number
  targetDate: string
}

export interface CsvRow {
  id: string
  date: string
  description: string
  amount: number
  account: string
  scope: CsvScope
  category: string
  notes: string
}

export interface ReviewItem {
  id: string
  date: string
  topic: string
  category: ReviewCategory
  owner: ReviewOwner
  status: ReviewStatus
  notes: string
}

export interface NetWorthSnapshot {
  id: string
  period: string
  netWorth: number
  personalAssets: number
  businessAssets: number
  debts: number
}

export interface HubState {
  intake: IntakeProfile
  checklist: ChecklistItem[]
  accounts: Account[]
  debts: Debt[]
  personalBudget: BudgetLine[]
  businessBudget: BudgetLine[]
  goals: Goal[]
  csvRows: CsvRow[]
  reviews: ReviewItem[]
  history: NetWorthSnapshot[]
  advisorPrompt: string
}

export type TourStatus = 'Safe to Edit (Light Blue)' | 'Auto-Formula (Hands Off)' | 'Overview'

export interface TourStep {
  id: string
  tab: TabId
  target: string
  title: string
  status: TourStatus
  body: string
}
