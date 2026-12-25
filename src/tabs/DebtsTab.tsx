import { Cell } from '../components/Cell'
import { EmptyCells, SheetFrame, SheetRow } from '../components/SheetFrame'
import { nperPayoff, utilization } from '../lib/formulas'
import { money, num, pct, pctPoints } from '../lib/format'
import { useHub } from '../state/HubContext'

const COLS = 10

export function DebtsTab() {
  const { state, computed, update } = useHub()

  return (
    <SheetFrame columns={COLS}>
      <SheetRow n={1}>
        <Cell address="A1" kind="header" value="DEBTS & PAYDOWN" colSpan={10} className="section-title" />
      </SheetRow>
      <SheetRow n={2}>
        <Cell
          address="A2"
          kind="label"
          value="Enter balances, APRs, limits, and payments in light blue. Utilization, payoff months, and Avalanche rank are formulas."
          colSpan={10}
        />
      </SheetRow>
      <SheetRow n={3}>
        <EmptyCells count={COLS} startCol={0} row={3} />
      </SheetRow>
      <SheetRow n={4}>
        <Cell address="A4" kind="header" value="DEBT KPIs" colSpan={10} className="section-title" />
      </SheetRow>
      <SheetRow n={5}>
        <Cell address="A5" kind="label" value="Total Debts" />
        <Cell address="B5" kind="label" value="Total Min Payment" />
        <Cell address="C5" kind="label" value="Total Target Payment" />
        <Cell address="D5" kind="label" value="Card Utilization" />
        <EmptyCells count={6} startCol={4} row={5} />
      </SheetRow>
      <SheetRow n={6}>
        <Cell
          address="A6"
          kind="formula"
          formula="=SUM(C10:C13)"
          display={money(computed.debts.totalDebts)}
          align="right"
        />
        <Cell
          address="B6"
          kind="formula"
          formula="=SUM(G10:G13)"
          display={money(computed.debts.totalMin)}
          align="right"
        />
        <Cell
          address="C6"
          kind="formula"
          formula="=SUM(H10:H13)"
          display={money(computed.debts.totalTarget)}
          align="right"
        />
        <Cell
          address="D6"
          kind="formula"
          formula="=SUMIF(B10:B13,&quot;Credit Card&quot;,C10:C13)/SUMIF(B10:B13,&quot;Credit Card&quot;,E10:E13)"
          display={pct(computed.debts.avgUtilization)}
          align="right"
        />
        <EmptyCells count={6} startCol={4} row={6} />
      </SheetRow>
      <SheetRow n={7}>
        <EmptyCells count={COLS} startCol={0} row={7} />
      </SheetRow>
      <SheetRow n={8}>
        <Cell
          address="A8"
          kind="header"
          value="PAYDOWN PLAN"
          colSpan={10}
          className="section-title"
        />
      </SheetRow>
      <SheetRow n={9}>
        <Cell address="A9" kind="label" value="Debt" tourId="tour-debts-plan" />
        <Cell address="B9" kind="label" value="Type" tourId="tour-debts-plan" />
        <Cell address="C9" kind="label" value="Balance" tourId="tour-debts-plan" />
        <Cell address="D9" kind="label" value="APR" tourId="tour-debts-plan" />
        <Cell address="E9" kind="label" value="Credit Limit" tourId="tour-debts-plan" />
        <Cell address="F9" kind="label" value="Utilization %" tourId="tour-debts-plan" />
        <Cell address="G9" kind="label" value="Min Payment" tourId="tour-debts-plan" />
        <Cell address="H9" kind="label" value="Target Payment" tourId="tour-debts-plan" />
        <Cell address="I9" kind="label" value="Est. Payoff Months" tourId="tour-debts-plan" />
        <Cell address="J9" kind="label" value="Avalanche Rank" tourId="tour-debts-plan" />
      </SheetRow>
      {state.debts.map((debt, index) => {
        const row = 10 + index
        const util = utilization(debt)
        const months = nperPayoff(debt.balance, debt.apr, debt.targetPayment)
        return (
          <SheetRow n={row} key={debt.id}>
            <Cell
              address={`A${row}`}
              kind="input"
              value={debt.name}
              tourId="tour-debts-plan"
              onChange={(value) =>
                update((draft) => {
                  draft.debts[index].name = value
                })
              }
            />
            <Cell address={`B${row}`} kind="label" value={debt.type} tourId="tour-debts-plan" />
            <Cell
              address={`C${row}`}
              kind="input"
              inputType="number"
              value={debt.balance}
              tourId="tour-debts-plan"
              onChange={(value) =>
                update((draft) => {
                  draft.debts[index].balance = Number(value.replace(/[$,]/g, '')) || 0
                })
              }
            />
            <Cell
              address={`D${row}`}
              kind="input"
              inputType="number"
              value={debt.apr}
              tourId="tour-debts-plan"
              onChange={(value) =>
                update((draft) => {
                  draft.debts[index].apr = Number(value.replace(/[%]/g, '')) || 0
                })
              }
            />
            <Cell
              address={`E${row}`}
              kind="input"
              inputType="number"
              value={debt.creditLimit}
              tourId="tour-debts-plan"
              onChange={(value) =>
                update((draft) => {
                  draft.debts[index].creditLimit = Number(value.replace(/[$,]/g, '')) || 0
                })
              }
            />
            <Cell
              address={`F${row}`}
              kind="formula"
              formula={`=IF(E${row}=0,"—",C${row}/E${row})`}
              display={debt.creditLimit > 0 ? pct(util) : '—'}
              align="right"
              tourId="tour-debts-plan"
            />
            <Cell
              address={`G${row}`}
              kind="input"
              inputType="number"
              value={debt.minPayment}
              tourId="tour-debts-plan"
              onChange={(value) =>
                update((draft) => {
                  draft.debts[index].minPayment = Number(value.replace(/[$,]/g, '')) || 0
                })
              }
            />
            <Cell
              address={`H${row}`}
              kind="input"
              inputType="number"
              value={debt.targetPayment}
              tourId="tour-debts-plan"
              onChange={(value) =>
                update((draft) => {
                  draft.debts[index].targetPayment = Number(value.replace(/[$,]/g, '')) || 0
                })
              }
            />
            <Cell
              address={`I${row}`}
              kind="formula"
              formula={`=IF(C${row}<=0,0,NPER(D${row}/12,-H${row},C${row}))`}
              display={Number.isFinite(months) ? num(months, 1) : '—'}
              align="right"
              tourId="tour-debts-plan"
            />
            <Cell
              address={`J${row}`}
              kind="formula"
              formula={`=RANK(D${row},$D$10:$D$13,0)`}
              display={String(computed.ranks[debt.id])}
              align="center"
              tourId="tour-debts-plan"
            />
          </SheetRow>
        )
      })}
      <SheetRow n={14}>
        <Cell address="A14" kind="label" value="Avalanche tip" />
        <Cell
          address="B14"
          kind="formula"
          formula='="Pay extra toward rank 1 first: "&INDEX(A10:A13,MATCH(1,J10:J13,0))'
          display={`Highest APR first: ${state.debts.find((debt) => computed.ranks[debt.id] === 1)?.name ?? ''} at ${pctPoints(state.debts.find((debt) => computed.ranks[debt.id] === 1)?.apr ?? 0)}`}
          colSpan={9}
        />
      </SheetRow>
    </SheetFrame>
  )
}
