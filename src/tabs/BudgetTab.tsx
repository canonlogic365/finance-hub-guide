import { Cell } from '../components/Cell'
import { EmptyCells, SheetFrame, SheetRow } from '../components/SheetFrame'
import { money, pct } from '../lib/format'
import { useHub } from '../state/HubContext'
import type { BudgetLine, BudgetKind } from '../types'

const COLS = 8

function BudgetTable({
  title,
  lines,
  startRow,
  path,
  tour,
}: {
  title: string
  lines: BudgetLine[]
  startRow: number
  path: 'personalBudget' | 'businessBudget'
  tour?: string
}) {
  const { update } = useHub()
  const headerRow = startRow
  const colHead = startRow + 1
  const firstLine = startRow + 2

  return (
    <>
      <SheetRow n={headerRow}>
        <Cell address={`A${headerRow}`} kind="header" value={title} colSpan={8} className="section-title" tourId={tour} />
      </SheetRow>
      <SheetRow n={colHead}>
        <Cell address={`A${colHead}`} kind="label" value="Line" tourId={tour} />
        <Cell address={`B${colHead}`} kind="label" value="Type" tourId={tour} />
        <Cell address={`C${colHead}`} kind="label" value="Monthly" tourId={tour} />
        <Cell address={`D${colHead}`} kind="label" value="Annualized" tourId={tour} />
        <EmptyCells count={4} startCol={4} row={colHead} />
      </SheetRow>
      {lines.map((line, index) => {
        const row = firstLine + index
        return (
          <SheetRow n={row} key={line.id}>
            <Cell
              address={`A${row}`}
              kind="input"
              value={line.label}
              tourId={tour}
              onChange={(value) =>
                update((draft) => {
                  draft[path][index].label = value
                })
              }
            />
            <Cell address={`B${row}`} kind="label" value={kindLabel(line.kind)} tourId={tour} />
            <Cell
              address={`C${row}`}
              kind="input"
              inputType="number"
              value={line.monthly}
              tourId={tour}
              onChange={(value) =>
                update((draft) => {
                  draft[path][index].monthly = Number(value.replace(/[$,]/g, '')) || 0
                })
              }
            />
            <Cell
              address={`D${row}`}
              kind="formula"
              formula={`=C${row}*12`}
              display={money(line.monthly * 12)}
              align="right"
              tourId={tour}
            />
            <EmptyCells count={4} startCol={4} row={row} />
          </SheetRow>
        )
      })}
    </>
  )
}

function kindLabel(kind: BudgetKind): string {
  if (kind === 'income') return 'Income'
  if (kind === 'fixed') return 'Fixed'
  if (kind === 'variable') return 'Variable'
  return 'Savings Transfer'
}

export function BudgetTab() {
  const { state, computed } = useHub()
  const personalStart = 8
  const personalSummaryRow = 22
  const businessStart = 28
  const businessSummaryRow = 36

  return (
    <SheetFrame columns={COLS}>
      <SheetRow n={1}>
        <Cell address="A1" kind="header" value="BUDGET & CASH FLOW" colSpan={8} className="section-title" />
      </SheetRow>
      <SheetRow n={2}>
        <Cell
          address="A2"
          kind="label"
          value="Personal and Business cash flow stay in separate tables. Surplus and savings rate are formulas."
          colSpan={8}
        />
      </SheetRow>
      <SheetRow n={3}>
        <EmptyCells count={COLS} startCol={0} row={3} />
      </SheetRow>
      <SheetRow n={4}>
        <Cell
          address="A4"
          kind="header"
          value="COMBINED SUMMARY"
          colSpan={8}
          className="section-title"
        />
      </SheetRow>
      <SheetRow n={5}>
        <Cell address="A5" kind="label" value="Personal Net Surplus" tourId="tour-budget-surplus" />
        <Cell
          address="B5"
          kind="formula"
          formula="=C24"
          display={money(computed.personal.surplus)}
          align="right"
          tourId="tour-budget-surplus"
        />
        <Cell address="C5" kind="label" value="Business Net Surplus" tourId="tour-budget-surplus" />
        <Cell
          address="D5"
          kind="formula"
          formula="=C38"
          display={money(computed.business.surplus)}
          align="right"
          tourId="tour-budget-surplus"
        />
        <Cell address="E5" kind="label" value="Personal Savings Rate" tourId="tour-budget-surplus" />
        <Cell
          address="F5"
          kind="formula"
          formula="=C25/C23"
          display={pct(computed.personal.savingsRate)}
          align="right"
          tourId="tour-budget-surplus"
        />
        <EmptyCells count={2} startCol={6} row={5} />
      </SheetRow>
      <SheetRow n={6}>
        <Cell address="A6" kind="label" value="Combined leftover cash flow" tourId="tour-budget-surplus" />
        <Cell
          address="B6"
          kind="formula"
          formula="=C26+C40"
          display={money(computed.monthlyNetCashFlow)}
          align="right"
          tourId="tour-budget-surplus"
        />
        <EmptyCells count={6} startCol={2} row={6} />
      </SheetRow>
      <SheetRow n={7}>
        <EmptyCells count={COLS} startCol={0} row={7} />
      </SheetRow>
      <BudgetTable
        title="PERSONAL MONTHLY CASH FLOW"
        lines={state.personalBudget}
        startRow={personalStart}
        path="personalBudget"
      />
      <SheetRow n={personalSummaryRow}>
        <Cell address={`A${personalSummaryRow}`} kind="label" value="Personal Income" />
        <Cell
          address={`C${personalSummaryRow}`}
          kind="formula"
          formula='=SUMIF(B10:B21,"Income",C10:C21)'
          display={money(computed.personal.income)}
          align="right"
        />
        <EmptyCells count={6} startCol={2} row={personalSummaryRow} />
      </SheetRow>
      <SheetRow n={personalSummaryRow + 1}>
        <Cell address={`A${personalSummaryRow + 1}`} kind="label" value="Personal Fixed + Variable" />
        <Cell
          address={`C${personalSummaryRow + 1}`}
          kind="formula"
          formula="=SUMIF(B10:B21,&quot;Fixed&quot;,C10:C21)+SUMIF(B10:B21,&quot;Variable&quot;,C10:C21)"
          display={money(computed.personal.expenses)}
          align="right"
        />
        <EmptyCells count={6} startCol={2} row={personalSummaryRow + 1} />
      </SheetRow>
      <SheetRow n={personalSummaryRow + 2}>
        <Cell address={`A${personalSummaryRow + 2}`} kind="label" value="Personal Net Surplus" />
        <Cell
          address={`C${personalSummaryRow + 2}`}
          kind="formula"
          formula={`=C${personalSummaryRow}-C${personalSummaryRow + 1}`}
          display={money(computed.personal.surplus)}
          align="right"
        />
        <Cell address={`D${personalSummaryRow + 2}`} kind="label" value="Savings Rate %" />
        <Cell
          address={`E${personalSummaryRow + 2}`}
          kind="formula"
          formula={`=C${personalSummaryRow + 3}/C${personalSummaryRow}`}
          display={pct(computed.personal.savingsRate)}
          align="right"
        />
        <EmptyCells count={3} startCol={5} row={personalSummaryRow + 2} />
      </SheetRow>
      <SheetRow n={personalSummaryRow + 3}>
        <Cell address={`A${personalSummaryRow + 3}`} kind="label" value="Personal Savings Transfers" />
        <Cell
          address={`C${personalSummaryRow + 3}`}
          kind="formula"
          formula='=SUMIF(B10:B21,"Savings Transfer",C10:C21)'
          display={money(computed.personal.savings)}
          align="right"
        />
        <EmptyCells count={6} startCol={2} row={personalSummaryRow + 3} />
      </SheetRow>
      <SheetRow n={personalSummaryRow + 4}>
        <Cell address={`A${personalSummaryRow + 4}`} kind="label" value="Personal leftover after savings" />
        <Cell
          address={`C${personalSummaryRow + 4}`}
          kind="formula"
          formula={`=C${personalSummaryRow + 2}-C${personalSummaryRow + 3}`}
          display={money(computed.personal.leftover)}
          align="right"
        />
        <EmptyCells count={6} startCol={2} row={personalSummaryRow + 4} />
      </SheetRow>
      <SheetRow n={27}>
        <EmptyCells count={COLS} startCol={0} row={27} />
      </SheetRow>
      <BudgetTable
        title="BUSINESS MONTHLY CASH FLOW"
        lines={state.businessBudget}
        startRow={businessStart}
        path="businessBudget"
      />
      <SheetRow n={businessSummaryRow}>
        <Cell address={`A${businessSummaryRow}`} kind="label" value="Business Income" />
        <Cell
          address={`C${businessSummaryRow}`}
          kind="formula"
          formula='=SUMIF(B30:B35,"Income",C30:C35)'
          display={money(computed.business.income)}
          align="right"
        />
        <EmptyCells count={6} startCol={2} row={businessSummaryRow} />
      </SheetRow>
      <SheetRow n={businessSummaryRow + 1}>
        <Cell address={`A${businessSummaryRow + 1}`} kind="label" value="Business Fixed + Variable" />
        <Cell
          address={`C${businessSummaryRow + 1}`}
          kind="formula"
          formula="=SUMIF(B30:B35,&quot;Fixed&quot;,C30:C35)+SUMIF(B30:B35,&quot;Variable&quot;,C30:C35)"
          display={money(computed.business.expenses)}
          align="right"
        />
        <EmptyCells count={6} startCol={2} row={businessSummaryRow + 1} />
      </SheetRow>
      <SheetRow n={businessSummaryRow + 2}>
        <Cell address={`A${businessSummaryRow + 2}`} kind="label" value="Business Net Surplus" />
        <Cell
          address={`C${businessSummaryRow + 2}`}
          kind="formula"
          formula={`=C${businessSummaryRow}-C${businessSummaryRow + 1}`}
          display={money(computed.business.surplus)}
          align="right"
        />
        <Cell address={`D${businessSummaryRow + 2}`} kind="label" value="Savings Rate %" />
        <Cell
          address={`E${businessSummaryRow + 2}`}
          kind="formula"
          formula={`=C${businessSummaryRow + 3}/C${businessSummaryRow}`}
          display={pct(computed.business.savingsRate)}
          align="right"
        />
        <EmptyCells count={3} startCol={5} row={businessSummaryRow + 2} />
      </SheetRow>
      <SheetRow n={businessSummaryRow + 3}>
        <Cell address={`A${businessSummaryRow + 3}`} kind="label" value="Business Savings / Tax Set-Aside" />
        <Cell
          address={`C${businessSummaryRow + 3}`}
          kind="formula"
          formula='=SUMIF(B30:B35,"Savings Transfer",C30:C35)'
          display={money(computed.business.savings)}
          align="right"
        />
        <EmptyCells count={6} startCol={2} row={businessSummaryRow + 3} />
      </SheetRow>
      <SheetRow n={businessSummaryRow + 4}>
        <Cell address={`A${businessSummaryRow + 4}`} kind="label" value="Business leftover after savings" />
        <Cell
          address={`C${businessSummaryRow + 4}`}
          kind="formula"
          formula={`=C${businessSummaryRow + 2}-C${businessSummaryRow + 3}`}
          display={money(computed.business.leftover)}
          align="right"
        />
        <EmptyCells count={6} startCol={2} row={businessSummaryRow + 4} />
      </SheetRow>
    </SheetFrame>
  )
}
