import { Cell } from '../components/Cell'
import { EmptyCells, SheetFrame, SheetRow } from '../components/SheetFrame'
import { useHub } from '../state/HubContext'
import type { ReviewCategory, ReviewOwner, ReviewStatus } from '../types'

const COLS = 8
const CATEGORIES: ReviewCategory[] = ['Tax', 'Accounts', 'Debts', 'Budget', 'Goals', 'Admin']
const OWNERS: ReviewOwner[] = ['Sample Client', 'Advisor', 'Together']
const STATUSES: ReviewStatus[] = ['Open', 'In Progress', 'Done']

export function AdvisorTab() {
  const { state, update } = useHub()

  return (
    <SheetFrame columns={COLS}>
      <SheetRow n={1}>
        <Cell address="A1" kind="header" value="ADVISOR REVIEW & TAX" colSpan={8} className="section-title" />
      </SheetRow>
      <SheetRow n={2}>
        <Cell
          address="A2"
          kind="label"
          value="Use the review log for monthly or quarterly check-ins. The tax block is a quick reference, not personal tax advice."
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
          value="MONTHLY / QUARTERLY REVIEW LOG"
          colSpan={8}
          className="section-title"
        />
      </SheetRow>
      <SheetRow n={5}>
        <Cell address="A5" kind="label" value="Date" tourId="tour-advisor-review" />
        <Cell address="B5" kind="label" value="Topic" tourId="tour-advisor-review" />
        <Cell address="C5" kind="label" value="Category" tourId="tour-advisor-review" />
        <Cell address="D5" kind="label" value="Owner" tourId="tour-advisor-review" />
        <Cell address="E5" kind="label" value="Status" tourId="tour-advisor-review" />
        <Cell address="F5" kind="label" value="Notes / questions" colSpan={3} tourId="tour-advisor-review" />
      </SheetRow>
      {state.reviews.map((item, index) => {
        const row = 6 + index
        return (
          <SheetRow n={row} key={item.id}>
            <Cell
              address={`A${row}`}
              kind="input"
              inputType="date"
              value={item.date}
              tourId="tour-advisor-review"
              onChange={(value) =>
                update((draft) => {
                  draft.reviews[index].date = value
                })
              }
            />
            <Cell
              address={`B${row}`}
              kind="input"
              value={item.topic}
              tourId="tour-advisor-review"
              onChange={(value) =>
                update((draft) => {
                  draft.reviews[index].topic = value
                })
              }
            />
            <Cell
              address={`C${row}`}
              kind="input"
              inputType="select"
              options={CATEGORIES}
              value={item.category}
              tourId="tour-advisor-review"
              onChange={(value) =>
                update((draft) => {
                  draft.reviews[index].category = value as ReviewCategory
                })
              }
            />
            <Cell
              address={`D${row}`}
              kind="input"
              inputType="select"
              options={OWNERS}
              value={item.owner}
              tourId="tour-advisor-review"
              onChange={(value) =>
                update((draft) => {
                  draft.reviews[index].owner = value as ReviewOwner
                })
              }
            />
            <Cell
              address={`E${row}`}
              kind="input"
              inputType="select"
              options={STATUSES}
              value={item.status}
              tourId="tour-advisor-review"
              onChange={(value) =>
                update((draft) => {
                  draft.reviews[index].status = value as ReviewStatus
                })
              }
            />
            <Cell
              address={`F${row}`}
              kind="input"
              value={item.notes}
              colSpan={3}
              onChange={(value) =>
                update((draft) => {
                  draft.reviews[index].notes = value
                })
              }
            />
          </SheetRow>
        )
      })}
      <SheetRow n={9}>
        <EmptyCells count={COLS} startCol={0} row={9} />
      </SheetRow>
      <SheetRow n={10}>
        <Cell
          address="A10"
          kind="header"
          value="ROTH VS TRADITIONAL & HSA QUICK REFERENCE"
          colSpan={8}
          className="section-title"
        />
      </SheetRow>
      <SheetRow n={11}>
        <Cell address="A11" kind="label" value="Topic" tourId="tour-advisor-review" />
        <Cell address="B11" kind="label" value="Roth IRA" colSpan={2} tourId="tour-advisor-review" />
        <Cell address="D11" kind="label" value="Traditional IRA / 401(k)" colSpan={2} tourId="tour-advisor-review" />
        <Cell address="F11" kind="label" value="HSA" colSpan={3} tourId="tour-advisor-review" />
      </SheetRow>
      <SheetRow n={12}>
        <Cell address="A12" kind="label" value="Tax timing" tourId="tour-advisor-review" />
        <Cell
          address="B12"
          kind="formula"
          formula="Quick reference"
          display="Contribute after-tax dollars; qualified withdrawals can be tax-free."
          colSpan={2}
          tourId="tour-advisor-review"
        />
        <Cell
          address="D12"
          kind="formula"
          formula="Quick reference"
          display="Contributions may reduce taxable income now; withdrawals are generally taxed later."
          colSpan={2}
          tourId="tour-advisor-review"
        />
        <Cell
          address="F12"
          kind="formula"
          formula="Quick reference"
          display="Often triple tax-advantaged when used for qualified medical costs."
          colSpan={3}
          tourId="tour-advisor-review"
        />
      </SheetRow>
      <SheetRow n={13}>
        <Cell address="A13" kind="label" value="This sample" tourId="tour-advisor-review" />
        <Cell
          address="B13"
          kind="formula"
          formula='=Accounts Roth IRA status'
          display="Roth IRA is marked Planned on the Accounts tab."
          colSpan={2}
          tourId="tour-advisor-review"
        />
        <Cell
          address="D13"
          kind="formula"
          formula="=Accounts 401(k)"
          display="401(k) is Active, with employee + employer contributions."
          colSpan={2}
          tourId="tour-advisor-review"
        />
        <Cell
          address="F13"
          kind="formula"
          formula="=Accounts HSA employer"
          display="HSA sample includes a $1,000 employer annual contribution."
          colSpan={3}
          tourId="tour-advisor-review"
        />
      </SheetRow>
      <SheetRow n={14}>
        <Cell address="A14" kind="label" value="Sit-down prompt" tourId="tour-advisor-review" />
            <Cell
              address="B14"
              kind="input"
              value={state.advisorPrompt}
          colSpan={7}
              onChange={(value) =>
                update((draft) => {
                  draft.advisorPrompt = value
                })
              }
            />
      </SheetRow>
    </SheetFrame>
  )
}
