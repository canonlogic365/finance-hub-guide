import { Cell } from '../components/Cell'
import { EmptyCells, SheetFrame, SheetRow } from '../components/SheetFrame'
import { money, pct } from '../lib/format'
import { useHub } from '../state/HubContext'
import type { ChecklistStatus, FilingStatus, ReviewCadence } from '../types'

const COLS = 8
const FILING: FilingStatus[] = [
  'Single',
  'Married Filing Jointly',
  'Married Filing Separately',
  'Head of Household',
]
const CADENCE: ReviewCadence[] = ['Monthly', 'Quarterly']
const STATUSES: ChecklistStatus[] = ['Not Started', 'In Progress', 'Done']

export function IntakeTab() {
  const { state, computed, update } = useHub()

  return (
    <SheetFrame columns={COLS}>
      <SheetRow n={1}>
        <Cell address="A1" kind="header" value="SIT-DOWN INTAKE" colSpan={8} className="section-title" />
      </SheetRow>
      <SheetRow n={2}>
        <Cell
          address="A2"
          kind="label"
          value="Fill the light-blue profile cells together. Checklist Status dropdowns drive the Completion % formula."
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
          value="CLIENT & TAX PROFILE"
          colSpan={8}
          className="section-title"
        />
      </SheetRow>
      <SheetRow n={5}>
        <Cell address="A5" kind="label" value="Client name" tourId="tour-intake-profile" />
        <Cell
          address="B5"
          kind="input"
          value={state.intake.clientName}
          tourId="tour-intake-profile"
          onChange={(value) =>
            update((draft) => {
              draft.intake.clientName = value
            })
          }
        />
        <Cell address="C5" kind="label" value="Filing status" tourId="tour-intake-profile" />
        <Cell
          address="D5"
          kind="input"
          inputType="select"
          options={FILING}
          value={state.intake.filingStatus}
          tourId="tour-intake-profile"
          onChange={(value) =>
            update((draft) => {
              draft.intake.filingStatus = value as FilingStatus
            })
          }
        />
        <EmptyCells count={4} startCol={4} row={5} />
      </SheetRow>
      <SheetRow n={6}>
        <Cell address="A6" kind="label" value="Review cadence" tourId="tour-intake-profile" />
        <Cell
          address="B6"
          kind="input"
          inputType="select"
          options={CADENCE}
          value={state.intake.reviewCadence}
          tourId="tour-intake-profile"
          onChange={(value) =>
            update((draft) => {
              draft.intake.reviewCadence = value as ReviewCadence
            })
          }
        />
        <Cell address="C6" kind="label" value="Monthly take-home pay" tourId="tour-intake-profile" />
        <Cell
          address="D6"
          kind="input"
          inputType="number"
          value={state.intake.takeHomePay}
          tourId="tour-intake-profile"
          onChange={(value) =>
            update((draft) => {
              draft.intake.takeHomePay = Number(value.replace(/[$,]/g, '')) || 0
            })
          }
        />
        <EmptyCells count={4} startCol={4} row={6} />
      </SheetRow>
      <SheetRow n={7}>
        <Cell address="A7" kind="label" value="Business name" tourId="tour-intake-profile" />
        <Cell
          address="B7"
          kind="input"
          value={state.intake.businessName}
          tourId="tour-intake-profile"
          onChange={(value) =>
            update((draft) => {
              draft.intake.businessName = value
            })
          }
        />
        <Cell address="C7" kind="label" value="Business type" tourId="tour-intake-profile" />
        <Cell
          address="D7"
          kind="input"
          value={state.intake.businessType}
          tourId="tour-intake-profile"
          onChange={(value) =>
            update((draft) => {
              draft.intake.businessType = value
            })
          }
        />
        <EmptyCells count={4} startCol={4} row={7} />
      </SheetRow>
      <SheetRow n={8}>
        <Cell address="A8" kind="label" value="State" tourId="tour-intake-profile" />
        <Cell
          address="B8"
          kind="input"
          value={state.intake.state}
          tourId="tour-intake-profile"
          onChange={(value) =>
            update((draft) => {
              draft.intake.state = value
            })
          }
        />
        <Cell address="C8" kind="label" value="Annualized take-home" tourId="tour-intake-profile" />
        <Cell
          address="D8"
          kind="formula"
          formula="=D6*12"
          display={money(state.intake.takeHomePay * 12)}
          align="right"
          tourId="tour-intake-profile"
        />
        <EmptyCells count={4} startCol={4} row={8} />
      </SheetRow>
      <SheetRow n={9}>
        <Cell address="A9" kind="label" value="Sit-down notes" tourId="tour-intake-profile" />
        <Cell
          address="B9"
          kind="input"
          value={state.intake.notes}
          colSpan={7}
          onChange={(value) =>
            update((draft) => {
              draft.intake.notes = value
            })
          }
        />
      </SheetRow>
      <SheetRow n={10}>
        <EmptyCells count={COLS} startCol={0} row={10} />
      </SheetRow>
      <SheetRow n={11}>
        <Cell
          address="A11"
          kind="header"
          value="GUIDED COLLECTION CHECKLIST"
          colSpan={6}
          className="section-title"
        />
        <Cell address="G11" kind="label" value="Completion %" tourId="tour-intake-checklist" />
        <Cell
          address="H11"
          kind="formula"
          formula='=COUNTIF(D13:D22,"Done")/COUNTA(B13:B22)'
          display={pct(computed.checklistPct)}
          align="right"
          tourId="tour-intake-checklist"
        />
      </SheetRow>
      <SheetRow n={12}>
        <Cell address="A12" kind="label" value="#" tourId="tour-intake-checklist" />
        <Cell address="B12" kind="label" value="Item to gather" colSpan={2} tourId="tour-intake-checklist" />
        <Cell address="D12" kind="label" value="Status" tourId="tour-intake-checklist" />
        <Cell address="E12" kind="label" value="Done?" tourId="tour-intake-checklist" />
        <EmptyCells count={3} startCol={5} row={12} />
      </SheetRow>
      {state.checklist.map((item, index) => {
        const row = 13 + index
        return (
          <SheetRow n={row} key={item.id}>
            <Cell address={`A${row}`} kind="label" value={index + 1} align="center" tourId="tour-intake-checklist" />
            <Cell address={`B${row}`} kind="label" value={item.item} colSpan={2} tourId="tour-intake-checklist" />
            <Cell
              address={`D${row}`}
              kind="input"
              inputType="select"
              options={STATUSES}
              value={item.status}
              tourId="tour-intake-checklist"
              onChange={(value) =>
                update((draft) => {
                  draft.checklist[index].status = value as ChecklistStatus
                })
              }
            />
            <Cell
              address={`E${row}`}
              kind="formula"
              formula={`=IF(D${row}="Done",1,0)`}
              display={item.status === 'Done' ? 'Yes' : 'No'}
              align="center"
              tourId="tour-intake-checklist"
            />
            <EmptyCells count={3} startCol={5} row={row} />
          </SheetRow>
        )
      })}
      <SheetRow n={23}>
        <Cell address="A23" kind="label" value="Items complete" tourId="tour-intake-checklist" />
        <Cell
          address="B23"
          kind="formula"
          formula='=COUNTIF(D13:D22,"Done")&" of "&COUNTA(B13:B22)'
          display={`${computed.checklistDone} of ${state.checklist.length}`}
          tourId="tour-intake-checklist"
        />
        <EmptyCells count={6} startCol={2} row={23} />
      </SheetRow>
    </SheetFrame>
  )
}
