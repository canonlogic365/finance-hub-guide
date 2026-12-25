import { Cell } from '../components/Cell'
import { EmptyCells, SheetFrame, SheetRow } from '../components/SheetFrame'
import { money, pct } from '../lib/format'
import { useHub } from '../state/HubContext'

const COLS = 9

export function GoalsTab() {
  const { computed, update } = useHub()
  const totalTarget = computed.goals.reduce((sum, goal) => sum + goal.target, 0)
  const totalSaved = computed.goals.reduce((sum, goal) => sum + goal.saved, 0)
  const totalRequired = computed.goals.reduce((sum, goal) => sum + goal.requiredMonthly, 0)

  return (
    <SheetFrame columns={COLS}>
      <SheetRow n={1}>
        <Cell address="A1" kind="header" value="1-3 YEAR GOALS" colSpan={9} className="section-title" />
      </SheetRow>
      <SheetRow n={2}>
        <Cell
          address="A2"
          kind="label"
          value="Set Target, Current Saved, and Target Date in light blue. Remaining, months, required savings, and % funded are formulas."
          colSpan={9}
        />
      </SheetRow>
      <SheetRow n={3}>
        <EmptyCells count={COLS} startCol={0} row={3} />
      </SheetRow>
      <SheetRow n={4}>
        <Cell address="A4" kind="header" value="GOALS KPIs" colSpan={9} className="section-title" />
      </SheetRow>
      <SheetRow n={5}>
        <Cell address="A5" kind="label" value="Total Target" />
        <Cell address="B5" kind="label" value="Total Saved" />
        <Cell address="C5" kind="label" value="Total Remaining" />
        <Cell address="D5" kind="label" value="Combined Monthly Need" />
        <EmptyCells count={5} startCol={4} row={5} />
      </SheetRow>
      <SheetRow n={6}>
        <Cell address="A6" kind="formula" formula="=SUM(C10:C12)" display={money(totalTarget)} align="right" />
        <Cell address="B6" kind="formula" formula="=SUM(D10:D12)" display={money(totalSaved)} align="right" />
        <Cell
          address="C6"
          kind="formula"
          formula="=A6-B6"
          display={money(Math.max(totalTarget - totalSaved, 0))}
          align="right"
        />
        <Cell
          address="D6"
          kind="formula"
          formula="=SUM(H10:H12)"
          display={money(totalRequired)}
          align="right"
        />
        <EmptyCells count={5} startCol={4} row={6} />
      </SheetRow>
      <SheetRow n={7}>
        <EmptyCells count={COLS} startCol={0} row={7} />
      </SheetRow>
      <SheetRow n={8}>
        <Cell
          address="A8"
          kind="header"
          value="GOAL TRACKER"
          colSpan={9}
          className="section-title"
        />
      </SheetRow>
      <SheetRow n={9}>
        <Cell address="A9" kind="label" value="Goal" tourId="tour-goals-car" />
        <Cell address="B9" kind="label" value="Horizon" tourId="tour-goals-car" />
        <Cell address="C9" kind="label" value="Target" tourId="tour-goals-car" />
        <Cell address="D9" kind="label" value="Current Saved" tourId="tour-goals-car" />
        <Cell address="E9" kind="label" value="Remaining" tourId="tour-goals-car" />
        <Cell address="F9" kind="label" value="Target Date" tourId="tour-goals-car" />
        <Cell address="G9" kind="label" value="Months Remaining" tourId="tour-goals-car" />
        <Cell address="H9" kind="label" value="Required Monthly Savings" tourId="tour-goals-car" />
        <Cell address="I9" kind="label" value="% Funded" tourId="tour-goals-car" />
      </SheetRow>
      {computed.goals.map((goal, index) => {
        const row = 10 + index
        const tour = 'tour-goals-car'
        return (
          <SheetRow n={row} key={goal.id}>
            <Cell
              address={`A${row}`}
              kind="input"
              value={goal.name}
              tourId={tour}
              onChange={(value) =>
                update((draft) => {
                  draft.goals[index].name = value
                })
              }
            />
            <Cell address={`B${row}`} kind="label" value={goal.horizon} tourId={tour} />
            <Cell
              address={`C${row}`}
              kind="input"
              inputType="number"
              value={goal.target}
              tourId={tour}
              onChange={(value) =>
                update((draft) => {
                  draft.goals[index].target = Number(value.replace(/[$,]/g, '')) || 0
                })
              }
            />
            <Cell
              address={`D${row}`}
              kind="input"
              inputType="number"
              value={goal.saved}
              tourId={tour}
              onChange={(value) =>
                update((draft) => {
                  draft.goals[index].saved = Number(value.replace(/[$,]/g, '')) || 0
                })
              }
            />
            <Cell
              address={`E${row}`}
              kind="formula"
              formula={`=MAX(C${row}-D${row},0)`}
              display={money(goal.remaining)}
              align="right"
              tourId={tour}
            />
            <Cell
              address={`F${row}`}
              kind="input"
              inputType="date"
              value={goal.targetDate}
              tourId={tour}
              onChange={(value) =>
                update((draft) => {
                  draft.goals[index].targetDate = value
                })
              }
            />
            <Cell
              address={`G${row}`}
              kind="formula"
              formula={`=MAX(DATEDIF(TODAY(),F${row},"M"),1)`}
              display={String(goal.monthsRemaining)}
              align="right"
              tourId={tour}
            />
            <Cell
              address={`H${row}`}
              kind="formula"
              formula={`=E${row}/G${row}`}
              display={money(goal.requiredMonthly)}
              align="right"
              tourId={tour}
            />
            <Cell
              address={`I${row}`}
              kind="formula"
              formula={`=IF(C${row}=0,0,D${row}/C${row})`}
              display={pct(goal.funded)}
              align="right"
              tourId={tour}
            />
          </SheetRow>
        )
      })}
    </SheetFrame>
  )
}
