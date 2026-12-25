import { Cell } from '../components/Cell'
import { EmptyCells, SheetFrame, SheetRow } from '../components/SheetFrame'
import { money, pctPoints } from '../lib/format'
import { useHub } from '../state/HubContext'
import type { AccountScope, AccountStatus } from '../types'

const COLS = 10
const SCOPES: AccountScope[] = ['Personal', 'Business']
const STATUSES: AccountStatus[] = ['Active', 'Planned', 'Closed']

export function AccountsTab() {
  const { state, computed, update } = useHub()

  return (
    <SheetFrame columns={COLS}>
      <SheetRow n={1}>
        <Cell address="A1" kind="header" value="ACCOUNTS" colSpan={10} className="section-title" />
      </SheetRow>
      <SheetRow n={2}>
        <Cell
          address="A2"
          kind="label"
          value="Seven starter accounts with illustrative sample balances. Light-blue cells are inputs; totals are formulas."
          colSpan={10}
        />
      </SheetRow>
      <SheetRow n={3}>
        <EmptyCells count={COLS} startCol={0} row={3} />
      </SheetRow>
      <SheetRow n={4}>
        <Cell address="A4" kind="header" value="ACCOUNT KPIs" colSpan={10} className="section-title" />
      </SheetRow>
      <SheetRow n={5}>
        <Cell address="A5" kind="label" value="Personal Assets" />
        <Cell address="B5" kind="label" value="Business Assets" />
        <Cell address="C5" kind="label" value="Total Assets" />
        <Cell address="D5" kind="label" value="Active Accounts" />
        <Cell address="E5" kind="label" value="Planned Accounts" />
        <Cell address="F5" kind="label" value="Annual Contrib Total" />
        <EmptyCells count={4} startCol={6} row={5} />
      </SheetRow>
      <SheetRow n={6}>
        <Cell
          address="A6"
          kind="formula"
          formula='=SUMIF(B10:B16,"Personal",E10:E16)'
          display={money(computed.accounts.personalAssets)}
          align="right"
        />
        <Cell
          address="B6"
          kind="formula"
          formula='=SUMIF(B10:B16,"Business",E10:E16)'
          display={money(computed.accounts.businessAssets)}
          align="right"
        />
        <Cell
          address="C6"
          kind="formula"
          formula="=A6+B6"
          display={money(computed.accounts.totalAssets)}
          align="right"
        />
        <Cell
          address="D6"
          kind="formula"
          formula='=COUNTIF(D10:D16,"Active")'
          display={String(computed.accounts.activeCount)}
          align="right"
        />
        <Cell
          address="E6"
          kind="formula"
          formula='=COUNTIF(D10:D16,"Planned")'
          display={String(computed.accounts.plannedCount)}
          align="right"
        />
        <Cell
          address="F6"
          kind="formula"
          formula="=SUM(G10:G16)+SUM(H10:H16)"
          display={money(computed.accounts.annualContribTotal + computed.accounts.employerContribTotal)}
          align="right"
        />
        <EmptyCells count={4} startCol={6} row={6} />
      </SheetRow>
      <SheetRow n={7}>
        <EmptyCells count={COLS} startCol={0} row={7} />
      </SheetRow>
      <SheetRow n={8}>
        <Cell
          address="A8"
          kind="header"
          value="STARTER ACCOUNTS"
          colSpan={10}
          className="section-title"
        />
      </SheetRow>
      <SheetRow n={9}>
        <Cell address="A9" kind="label" value="Account" tourId="tour-accounts-balances" />
        <Cell address="B9" kind="label" value="Scope" tourId="tour-accounts-scope" />
        <Cell address="C9" kind="label" value="Category" tourId="tour-accounts-scope" />
        <Cell address="D9" kind="label" value="Status" tourId="tour-accounts-scope" />
        <Cell address="E9" kind="label" value="Balance" tourId="tour-golden-rule tour-accounts-balances" />
        <Cell address="F9" kind="label" value="APY %" tourId="tour-golden-rule" />
        <Cell address="G9" kind="label" value="Annual Contrib" tourId="tour-golden-rule" />
        <Cell address="H9" kind="label" value="Employer Contrib" tourId="tour-golden-rule" />
        <Cell address="I9" kind="label" value="Notes" />
        <Cell address="J9" kind="label" value="Contrib Total" tourId="tour-golden-rule" />
      </SheetRow>
      {state.accounts.map((account, index) => {
        const row = 10 + index
        return (
          <SheetRow n={row} key={account.id}>
            <Cell
              address={`A${row}`}
              kind="input"
              value={account.name}
              tourId="tour-accounts-balances"
              onChange={(value) =>
                update((draft) => {
                  draft.accounts[index].name = value
                })
              }
            />
            <Cell
              address={`B${row}`}
              kind="input"
              inputType="select"
              options={SCOPES}
              value={account.scope}
              tourId="tour-accounts-scope"
              onChange={(value) =>
                update((draft) => {
                  draft.accounts[index].scope = value as AccountScope
                })
              }
            />
            <Cell
              address={`C${row}`}
              kind="input"
              value={account.category}
              tourId="tour-accounts-scope"
              onChange={(value) =>
                update((draft) => {
                  draft.accounts[index].category = value
                })
              }
            />
            <Cell
              address={`D${row}`}
              kind="input"
              inputType="select"
              options={STATUSES}
              value={account.status}
              tourId="tour-accounts-scope"
              onChange={(value) =>
                update((draft) => {
                  draft.accounts[index].status = value as AccountStatus
                })
              }
            />
            <Cell
              address={`E${row}`}
              kind="input"
              inputType="number"
              value={account.balance}
              tourId="tour-golden-rule tour-accounts-balances"
              onChange={(value) =>
                update((draft) => {
                  draft.accounts[index].balance = Number(value.replace(/[$,]/g, '')) || 0
                })
              }
            />
            <Cell
              address={`F${row}`}
              kind="input"
              inputType="number"
              value={account.apy}
              tourId="tour-golden-rule"
              onChange={(value) =>
                update((draft) => {
                  draft.accounts[index].apy = Number(value.replace(/[%]/g, '')) || 0
                })
              }
            />
            <Cell
              address={`G${row}`}
              kind="input"
              inputType="number"
              value={account.annualContrib}
              tourId="tour-golden-rule"
              onChange={(value) =>
                update((draft) => {
                  draft.accounts[index].annualContrib = Number(value.replace(/[$,]/g, '')) || 0
                })
              }
            />
            <Cell
              address={`H${row}`}
              kind="input"
              inputType="number"
              value={account.employerContrib}
              tourId="tour-golden-rule"
              onChange={(value) =>
                update((draft) => {
                  draft.accounts[index].employerContrib = Number(value.replace(/[$,]/g, '')) || 0
                })
              }
            />
            <Cell
              address={`I${row}`}
              kind="input"
              value={account.notes}
              onChange={(value) =>
                update((draft) => {
                  draft.accounts[index].notes = value
                })
              }
            />
            <Cell
              address={`J${row}`}
              kind="formula"
              formula={`=G${row}+H${row}`}
              display={money(account.annualContrib + account.employerContrib)}
              align="right"
              tourId="tour-golden-rule"
            />
          </SheetRow>
        )
      })}
      <SheetRow n={17}>
        <Cell address="A17" kind="label" value="Totals" tourId="tour-accounts-balances" />
        <EmptyCells count={3} startCol={1} row={17} />
        <Cell
          address="E17"
          kind="formula"
          formula="=SUM(E10:E16)"
          display={money(computed.accounts.totalAssets)}
          align="right"
          tourId="tour-golden-rule tour-accounts-balances"
        />
        <Cell address="F17" kind="label" value="" />
        <Cell
          address="G17"
          kind="formula"
          formula="=SUM(G10:G16)"
          display={money(computed.accounts.annualContribTotal)}
          align="right"
        />
        <Cell
          address="H17"
          kind="formula"
          formula="=SUM(H10:H16)"
          display={money(computed.accounts.employerContribTotal)}
          align="right"
        />
        <Cell address="I17" kind="label" value="HSA employer annual contrib is $1,000 in this sample." />
        <Cell
          address="J17"
          kind="formula"
          formula="=SUM(J10:J16)"
          display={money(computed.accounts.annualContribTotal + computed.accounts.employerContribTotal)}
          align="right"
        />
      </SheetRow>
      <SheetRow n={18}>
        <Cell address="A18" kind="label" value="HYSA APY note" />
        <Cell
          address="B18"
          kind="formula"
          formula='=F12&"% / "&F13&"%"'
          display={`${pctPoints(state.accounts[2].apy)} and ${pctPoints(state.accounts[3].apy)} on High-Yield Savings #1 and #2`}
          colSpan={9}
        />
      </SheetRow>
    </SheetFrame>
  )
}
