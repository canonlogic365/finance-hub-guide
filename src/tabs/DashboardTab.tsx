import { Cell } from '../components/Cell'
import { EmptyCells, SheetFrame, SheetRow } from '../components/SheetFrame'
import { money, pct } from '../lib/format'
import { useHub } from '../state/HubContext'

const COLS = 12

export function DashboardTab() {
  const { state, computed, update } = useHub()
  const maxAsset = Math.max(...computed.breakdown.map((slice) => slice.value), 1)

  return (
    <SheetFrame columns={COLS}>
      <SheetRow n={1}>
        <Cell address="A1" kind="header" value="BIG LOOK DASHBOARD" colSpan={12} className="section-title" />
      </SheetRow>
      <SheetRow n={2}>
        <Cell
          address="A2"
          kind="label"
          value="Live picture of Sample Client finances. All figures below are formulas fed by the other tabs."
          colSpan={12}
        />
      </SheetRow>
      <SheetRow n={3}>
        <EmptyCells count={COLS} startCol={0} row={3} />
      </SheetRow>
      <SheetRow n={4}>
        <Cell address="A4" kind="header" value="LIVE KPI STRIP" colSpan={12} className="section-title" />
      </SheetRow>
      <SheetRow n={5}>
        <Cell address="A5" kind="label" value="Total Net Worth" tourId="tour-dashboard-kpis" />
        <Cell address="B5" kind="label" value="Personal Assets" tourId="tour-dashboard-kpis" />
        <Cell address="C5" kind="label" value="Business Assets" tourId="tour-dashboard-kpis" />
        <Cell address="D5" kind="label" value="Total Debts" tourId="tour-dashboard-kpis" />
        <Cell address="E5" kind="label" value="Monthly Net Cash Flow" colSpan={2} tourId="tour-dashboard-kpis" />
        <Cell address="G5" kind="label" value="Personal Savings Rate" colSpan={2} tourId="tour-dashboard-kpis" />
        <EmptyCells count={4} startCol={8} row={5} />
      </SheetRow>
      <SheetRow n={6}>
        <Cell
          address="A6"
          kind="formula"
          formula="=B6+C6-D6"
          display={money(computed.netWorth)}
          align="right"
          tourId="tour-dashboard-kpis"
        />
        <Cell
          address="B6"
          kind="formula"
          formula="=SUMIF(Accounts!B:B,&quot;Personal&quot;,Accounts!E:E)"
          display={money(computed.accounts.personalAssets)}
          align="right"
          tourId="tour-dashboard-kpis"
        />
        <Cell
          address="C6"
          kind="formula"
          formula="=SUMIF(Accounts!B:B,&quot;Business&quot;,Accounts!E:E)"
          display={money(computed.accounts.businessAssets)}
          align="right"
          tourId="tour-dashboard-kpis"
        />
        <Cell
          address="D6"
          kind="formula"
          formula="=SUM('Debts & Paydown'!B:B)"
          display={money(computed.debts.totalDebts)}
          align="right"
          tourId="tour-dashboard-kpis"
        />
        <Cell
          address="E6"
          kind="formula"
          formula="='Budget & Cash Flow'!C40+'Budget & Cash Flow'!C58"
          display={money(computed.monthlyNetCashFlow)}
          align="right"
          colSpan={2}
          tourId="tour-dashboard-kpis"
        />
        <Cell
          address="G6"
          kind="formula"
          formula="='Budget & Cash Flow'!C38/'Budget & Cash Flow'!C20"
          display={pct(computed.personalSavingsRate)}
          align="right"
          colSpan={2}
          tourId="tour-dashboard-kpis"
        />
        <EmptyCells count={4} startCol={8} row={6} />
      </SheetRow>
      <SheetRow n={7}>
        <EmptyCells count={COLS} startCol={0} row={7} />
      </SheetRow>
      <SheetRow n={8}>
        <Cell address="A8" kind="header" value="ACTIVE ASSET BREAKDOWN" colSpan={5} className="section-title" />
        <Cell address="F8" kind="header" value="ASSET BREAKDOWN CHART" colSpan={7} className="section-title" />
      </SheetRow>
      <SheetRow n={9}>
        <Cell address="A9" kind="label" value="Category" />
        <Cell address="B9" kind="label" value="Amount" />
        <Cell address="C9" kind="label" value="Share of Assets" />
        <EmptyCells count={2} startCol={3} row={9} />
        <Cell address="F9" kind="label" value="Horizontal bars update live from Accounts." colSpan={7} />
      </SheetRow>
      {computed.breakdown.map((slice, index) => {
        const row = 10 + index
        const share = computed.accounts.totalAssets === 0 ? 0 : slice.value / computed.accounts.totalAssets
        return (
          <SheetRow n={row} key={slice.label}>
            <Cell address={`A${row}`} kind="formula" formula={`=Accounts category ${slice.label}`} display={slice.label} />
            <Cell
              address={`B${row}`}
              kind="formula"
              formula={`=SUMIF(Accounts!C:C,A${row},Accounts!E:E)`}
              display={money(slice.value)}
              align="right"
            />
            <Cell
              address={`C${row}`}
              kind="formula"
              formula={`=B${row}/$B$13`}
              display={pct(share)}
              align="right"
            />
            <EmptyCells count={2} startCol={3} row={row} />
            <td className="sheet-cell cell-formula chart-cell" colSpan={7}>
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{ width: `${(slice.value / maxAsset) * 100}%`, background: slice.color }}
                />
                <span>{slice.label}</span>
              </div>
            </td>
          </SheetRow>
        )
      })}
      <SheetRow n={13}>
        <Cell address="A13" kind="label" value="Total Assets" />
        <Cell
          address="B13"
          kind="formula"
          formula="=SUM(B10:B12)"
          display={money(computed.accounts.totalAssets)}
          align="right"
        />
        <Cell address="C13" kind="formula" formula="=SUM(C10:C12)" display={pct(1)} align="right" />
        <EmptyCells count={9} startCol={3} row={13} />
      </SheetRow>
      <SheetRow n={14}>
        <EmptyCells count={COLS} startCol={0} row={14} />
      </SheetRow>
      <SheetRow n={15}>
        <Cell address="A15" kind="header" value="PLANNED ACCOUNTS STATUS" colSpan={5} className="section-title" />
        <Cell address="F15" kind="header" value="1-3 YEAR GOALS SUMMARY" colSpan={7} className="section-title" />
      </SheetRow>
      <SheetRow n={16}>
        <Cell address="A16" kind="label" value="Planned count" />
        <Cell
          address="B16"
          kind="formula"
          formula='=COUNTIF(Accounts!D:D,"Planned")&" Planned: "&TEXTJOIN(", ",TRUE,FILTER(Accounts!A:A,Accounts!D:D="Planned"))'
          display={computed.plannedLabel}
          colSpan={4}
        />
        <Cell address="F16" kind="label" value="Goal" />
        <Cell address="G16" kind="label" value="% Funded" />
        <Cell address="H16" kind="label" value="Required Monthly" />
        <EmptyCells count={4} startCol={8} row={16} />
      </SheetRow>
      {computed.goals.map((goal, index) => {
        const row = 17 + index
        return (
          <SheetRow n={row} key={goal.id}>
            {index === 0 ? (
              <>
                <Cell address={`A${row}`} kind="label" value="Next action" />
                <Cell
                  address={`B${row}`}
                  kind="formula"
                  formula='=IF(B16="","None","Open "&B16)'
                  display="Open Roth IRA when ready"
                  colSpan={4}
                />
              </>
            ) : (
              <EmptyCells count={5} startCol={0} row={row} />
            )}
            <Cell address={`F${row}`} kind="formula" formula={`='1-3 Year Goals'!A${10 + index}`} display={goal.name} />
            <Cell
              address={`G${row}`}
              kind="formula"
              formula={`='1-3 Year Goals'!H${10 + index}`}
              display={pct(goal.funded)}
              align="right"
            />
            <Cell
              address={`H${row}`}
              kind="formula"
              formula={`='1-3 Year Goals'!G${10 + index}`}
              display={money(goal.requiredMonthly)}
              align="right"
            />
            <EmptyCells count={4} startCol={8} row={row} />
          </SheetRow>
        )
      })}
      <SheetRow n={20}>
        <EmptyCells count={COLS} startCol={0} row={20} />
      </SheetRow>
      <SheetRow n={21}>
        <Cell
          address="A21"
          kind="header"
          value="MONTHLY / QUARTERLY NET WORTH SNAPSHOT HISTORY"
          colSpan={12}
          className="section-title"
        />
      </SheetRow>
      <SheetRow n={22}>
        <Cell address="A22" kind="label" value="Period" tourId="tour-dashboard-history" />
        <Cell address="B22" kind="label" value="Personal Assets" tourId="tour-dashboard-history" />
        <Cell address="C22" kind="label" value="Business Assets" tourId="tour-dashboard-history" />
        <Cell address="D22" kind="label" value="Debts" tourId="tour-dashboard-history" />
        <Cell address="E22" kind="label" value="Net Worth" tourId="tour-dashboard-history" />
        <Cell address="F22" kind="label" value="Change vs Prior" tourId="tour-dashboard-history" />
        <EmptyCells count={6} startCol={6} row={22} />
      </SheetRow>
      {state.history.map((snap, index) => {
        const row = 23 + index
        const prior = index === 0 ? snap.netWorth : state.history[index - 1].netWorth
        const liveWorth = snap.personalAssets + snap.businessAssets - snap.debts
        return (
          <SheetRow n={row} key={snap.id}>
            <Cell
              address={`A${row}`}
              kind="input"
              value={snap.period}
              tourId="tour-dashboard-history"
              onChange={(value) =>
                update((draft) => {
                  draft.history[index].period = value
                })
              }
            />
            <Cell
              address={`B${row}`}
              kind="input"
              inputType="number"
              value={snap.personalAssets}
              tourId="tour-dashboard-history"
              onChange={(value) =>
                update((draft) => {
                  draft.history[index].personalAssets = Number(value.replace(/[$,]/g, '')) || 0
                })
              }
            />
            <Cell
              address={`C${row}`}
              kind="input"
              inputType="number"
              value={snap.businessAssets}
              tourId="tour-dashboard-history"
              onChange={(value) =>
                update((draft) => {
                  draft.history[index].businessAssets = Number(value.replace(/[$,]/g, '')) || 0
                })
              }
            />
            <Cell
              address={`D${row}`}
              kind="input"
              inputType="number"
              value={snap.debts}
              tourId="tour-dashboard-history"
              onChange={(value) =>
                update((draft) => {
                  draft.history[index].debts = Number(value.replace(/[$,]/g, '')) || 0
                })
              }
            />
            <Cell
              address={`E${row}`}
              kind="formula"
              formula={`=B${row}+C${row}-D${row}`}
              display={money(liveWorth)}
              align="right"
              tourId="tour-dashboard-history"
            />
            <Cell
              address={`F${row}`}
              kind="formula"
              formula={index === 0 ? '—' : `=E${row}-E${row - 1}`}
              display={index === 0 ? '—' : money(liveWorth - prior)}
              align="right"
              tourId="tour-dashboard-history"
            />
            <EmptyCells count={6} startCol={6} row={row} />
          </SheetRow>
        )
      })}
    </SheetFrame>
  )
}
