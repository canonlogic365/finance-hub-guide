import type { TabId } from '../types'
import { SHEET_LAYOUT, serialToDate, type InputMap } from '../engine/eval'

function blankInputs(): InputMap {
  const inputs = {} as InputMap
  for (const tab of SHEET_LAYOUT.tabs) {
    inputs[tab.id] = {}
    for (const cell of Object.values(tab.cells)) {
      if (!cell.role.startsWith('INPUT')) continue
      if (cell.format === 'yyyy-mm-dd' && /^\d+$/.test(cell.entered)) {
        inputs[tab.id][cell.address] = serialToDate(Number(cell.entered))
      } else {
        inputs[tab.id][cell.address] = cell.entered
      }
    }
  }
  return inputs
}

function set(inputs: InputMap, tab: TabId, values: Record<string, string>) {
  Object.assign(inputs[tab], values)
}

export function createSampleInputs(): InputMap {
  const inputs = blankInputs()

  set(inputs, 'intake', {
    B6: 'Sample Client',
    B9: '5400',
    B10: 'Sample Studio LLC',
    B11: 'Quarterly estimates reviewed with CPA',
    C16: 'Done',
    C17: 'Done',
    C18: 'In Progress',
    C19: 'Done',
    C20: 'In Progress',
    C21: 'Done',
    C22: 'In Progress',
    C23: 'Done',
    C24: 'Not Started',
    C25: 'Done',
    D16: 'Balances entered as sample figures',
    D23: 'Buy a Car target filled for the walkthrough',
  })

  set(inputs, 'accounts', {
    B7: 'Sample Brokerage',
    F7: '84200',
    H7: '2700',
    I7: '450',
    B8: 'Sample Health Bank',
    F8: '6200',
    I8: '150',
    B9: 'Sample Bank',
    F9: '14500',
    I9: '400',
    B10: 'Sample Bank',
    F10: '8200',
    I10: '200',
    B11: 'Sample Brokerage',
    B12: 'Sample Bank',
    F12: '4100',
    B13: 'Sample Bank',
    F13: '12600',
  })

  set(inputs, 'debts', {
    A7: 'Sample Rewards Card',
    B7: 'Personal',
    C7: 'Credit Card',
    D7: '4200',
    E7: '0.2299',
    F7: '8000',
    H7: '95',
    I7: '250',
    L7: 'Avalanche candidate while APR stays high',
    A8: 'Sample Auto Loan',
    B8: 'Personal',
    C8: 'Auto Loan',
    D8: '11200',
    E8: '0.064',
    F8: '',
    H8: '310',
    I8: '310',
    L8: 'Fixed installment loan',
    A9: 'Sample Business Card',
    B9: 'Business',
    C9: 'Credit Card',
    D9: '1800',
    E9: '0.1999',
    F9: '5000',
    H9: '45',
    I9: '120',
    L9: 'Keep business spend separate',
  })

  set(inputs, 'budget', {
    D8: '5400',
    D9: '120',
    D10: '1650',
    D11: '180',
    D12: '420',
    D13: '140',
    D14: '450',
    D15: '95',
    D16: '420',
    D17: '180',
    D18: '140',
    D19: '120',
    D20: '400',
    D21: '250',
    D22: '200',
    D29: '6200',
    D30: '400',
    D31: '180',
    D32: '90',
    D33: '450',
    D34: '320',
    D35: '240',
    D36: '150',
    D37: '900',
    D38: '400',
  })

  set(inputs, 'goals', {
    D7: '18000',
    E7: '4500',
    A8: 'Emergency Fund',
    B8: 'Personal',
    C8: '2-Year',
    D8: '15000',
    E8: '8200',
    G8: '2028-12-25',
    K8: 'Three to six months of expenses',
    A9: 'Roth IRA Seed',
    B9: 'Personal',
    C9: '3-Year',
    D9: '7000',
    E9: '1200',
    G9: '2029-12-25',
    K9: 'Start once the Roth IRA is open',
  })

  set(inputs, 'csv', {
    A10: '2026-12-02',
    B10: 'Personal Checking',
    C10: 'Personal',
    D10: 'Sample paycheck',
    E10: 'Income',
    F10: '2700',
    G10: '',
    A11: '2026-12-03',
    B11: 'Personal Checking',
    C11: 'Personal',
    D11: 'Sample rent payment',
    E11: 'Operating / Living',
    F11: '',
    G11: '1650',
    A12: '2026-12-05',
    B12: 'High-Yield Savings #1',
    C12: 'Personal',
    D12: 'Sample HYSA transfer',
    E12: 'Savings / Transfer',
    F12: '',
    G12: '400',
    A13: '2026-12-08',
    B13: 'Business Checking',
    C13: 'Business',
    D13: 'Sample client invoice',
    E13: 'Income',
    F13: '1800',
    G13: '',
    A14: '2026-12-11',
    B14: 'Business Checking',
    C14: 'Business',
    D14: 'Sample software subscription',
    E14: 'Operating / Living',
    F14: '',
    G14: '180',
    A15: '2026-12-15',
    B15: 'Personal Checking',
    C15: 'Personal',
    D15: 'Sample grocery run',
    E15: 'Operating / Living',
    F15: '',
    G15: '126.40',
  })

  set(inputs, 'dashboard', {
    B25: '117200',
    C25: '12600',
    D25: '17200',
    A26: '2027-01-25',
    B26: '119800',
    C26: '13100',
    D26: '16400',
    G26: 'Sample monthly check-in snapshot',
  })

  return inputs
}
