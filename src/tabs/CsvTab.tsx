import { Cell } from '../components/Cell'
import { EmptyCells, SheetFrame, SheetRow } from '../components/SheetFrame'
import { computeCsvRow } from '../lib/formulas'
import { money } from '../lib/format'
import { useHub } from '../state/HubContext'
import type { CsvScope } from '../types'

const COLS = 9
const SCOPES: CsvScope[] = ['Personal', 'Business']

export function CsvTab() {
  const { state, computed, update } = useHub()

  return (
    <SheetFrame columns={COLS}>
      <SheetRow n={1}>
        <Cell address="A1" kind="header" value="CSV IMPORT STAGING" colSpan={9} className="section-title" />
      </SheetRow>
      <SheetRow n={2}>
        <Cell
          address="A2"
          kind="label"
          value="Paste bank, card, or 401(k) exports into light-blue Columns A–G. Columns H–I and the rollups are formulas."
          colSpan={9}
        />
      </SheetRow>
      <SheetRow n={3}>
        <EmptyCells count={COLS} startCol={0} row={3} />
      </SheetRow>
      <SheetRow n={4}>
        <Cell address="A4" kind="header" value="SCOPE ROLLUPS" colSpan={4} className="section-title" />
        <Cell address="E4" kind="header" value="CATEGORY ROLLUPS" colSpan={5} className="section-title" />
      </SheetRow>
      <SheetRow n={5}>
        <Cell address="A5" kind="label" value="Scope" />
        <Cell address="B5" kind="label" value="Net Amount" />
        <EmptyCells count={2} startCol={2} row={5} />
        <Cell address="E5" kind="label" value="Category" />
        <Cell address="F5" kind="label" value="Net Amount" />
        <EmptyCells count={3} startCol={6} row={5} />
      </SheetRow>
      {Array.from({ length: Math.max(computed.csv.byScope.length, computed.csv.byCategory.length) }, (_, index) => {
        const row = 6 + index
        const scope = computed.csv.byScope[index]
        const category = computed.csv.byCategory[index]
        return (
          <SheetRow n={row} key={row}>
            {scope ? (
              <>
                <Cell
                  address={`A${row}`}
                  kind="formula"
                  formula={`=INDEX(UNIQUE(E16:E),${index + 1})`}
                  display={scope.key}
                />
                <Cell
                  address={`B${row}`}
                  kind="formula"
                  formula={`=SUMIF($E$17:$E,$A${row},$H$17:$H)`}
                  display={money(scope.total)}
                  align="right"
                />
              </>
            ) : (
              <EmptyCells count={2} startCol={0} row={row} />
            )}
            <EmptyCells count={2} startCol={2} row={row} />
            {category ? (
              <>
                <Cell
                  address={`E${row}`}
                  kind="formula"
                  formula={`=INDEX(UNIQUE(F16:F),${index + 1})`}
                  display={category.key}
                />
                <Cell
                  address={`F${row}`}
                  kind="formula"
                  formula={`=SUMIF($F$17:$F,$E${row},$H$17:$H)`}
                  display={money(category.total)}
                  align="right"
                />
              </>
            ) : (
              <EmptyCells count={2} startCol={4} row={row} />
            )}
            <EmptyCells count={3} startCol={6} row={row} />
          </SheetRow>
        )
      })}
      <SheetRow n={14}>
        <EmptyCells count={COLS} startCol={0} row={14} />
      </SheetRow>
      <SheetRow n={15}>
        <Cell
          address="A15"
          kind="header"
          value="PASTE EXPORT ROWS  ·  A–G INPUT  ·  H–I FORMULA"
          colSpan={9}
          className="section-title"
        />
      </SheetRow>
      <SheetRow n={16}>
        <Cell address="A16" kind="label" value="Date" tourId="tour-csv-paste" />
        <Cell address="B16" kind="label" value="Description" tourId="tour-csv-paste" />
        <Cell address="C16" kind="label" value="Amount" tourId="tour-csv-paste" />
        <Cell address="D16" kind="label" value="Account" tourId="tour-csv-paste" />
        <Cell address="E16" kind="label" value="Scope" tourId="tour-csv-paste" />
        <Cell address="F16" kind="label" value="Category" tourId="tour-csv-paste" />
        <Cell address="G16" kind="label" value="Notes" tourId="tour-csv-paste" />
        <Cell address="H16" kind="label" value="Net Amount" tourId="tour-csv-paste" />
        <Cell address="I16" kind="label" value="Month" tourId="tour-csv-paste" />
      </SheetRow>
      {state.csvRows.map((rowData, index) => {
        const row = 17 + index
        const calc = computeCsvRow(rowData)
        return (
          <SheetRow n={row} key={rowData.id}>
            <Cell
              address={`A${row}`}
              kind="input"
              inputType="date"
              value={rowData.date}
              tourId="tour-csv-paste"
              onChange={(value) =>
                update((draft) => {
                  draft.csvRows[index].date = value
                })
              }
            />
            <Cell
              address={`B${row}`}
              kind="input"
              value={rowData.description}
              tourId="tour-csv-paste"
              onChange={(value) =>
                update((draft) => {
                  draft.csvRows[index].description = value
                })
              }
            />
            <Cell
              address={`C${row}`}
              kind="input"
              inputType="number"
              value={rowData.amount}
              tourId="tour-csv-paste"
              onChange={(value) =>
                update((draft) => {
                  draft.csvRows[index].amount = Number(value.replace(/[$,]/g, '')) || 0
                })
              }
            />
            <Cell
              address={`D${row}`}
              kind="input"
              value={rowData.account}
              tourId="tour-csv-paste"
              onChange={(value) =>
                update((draft) => {
                  draft.csvRows[index].account = value
                })
              }
            />
            <Cell
              address={`E${row}`}
              kind="input"
              inputType="select"
              options={SCOPES}
              value={rowData.scope}
              tourId="tour-csv-paste"
              onChange={(value) =>
                update((draft) => {
                  draft.csvRows[index].scope = value as CsvScope
                })
              }
            />
            <Cell
              address={`F${row}`}
              kind="input"
              value={rowData.category}
              tourId="tour-csv-paste"
              onChange={(value) =>
                update((draft) => {
                  draft.csvRows[index].category = value
                })
              }
            />
            <Cell
              address={`G${row}`}
              kind="input"
              value={rowData.notes}
              tourId="tour-csv-paste"
              onChange={(value) =>
                update((draft) => {
                  draft.csvRows[index].notes = value
                })
              }
            />
            <Cell
              address={`H${row}`}
              kind="formula"
              formula={`=C${row}`}
              display={money(calc.netAmount)}
              align="right"
              tourId="tour-csv-paste"
            />
            <Cell
              address={`I${row}`}
              kind="formula"
              formula={`=TEXT(A${row},"YYYY-MM")`}
              display={calc.month}
              align="center"
              tourId="tour-csv-paste"
            />
          </SheetRow>
        )
      })}
    </SheetFrame>
  )
}
