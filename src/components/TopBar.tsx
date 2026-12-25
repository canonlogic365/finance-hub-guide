import { SheetsIcon } from './SheetsIcon'
import { useHub } from '../state/HubContext'

export function TopBar({
  tourActive,
  onStartTour,
  onExplore,
}: {
  tourActive: boolean
  onStartTour: () => void
  onExplore: () => void
}) {
  const { selected, resetSample } = useHub()
  const formulaText = selected
    ? selected.kind === 'formula'
      ? (selected.formula ?? selected.raw)
      : selected.raw
    : ''

  return (
    <header className="top-bar">
      <div className="top-bar-main">
        <div className="brand">
          <SheetsIcon />
          <div>
            <div className="brand-kicker">Google Sheets walkthrough</div>
            <h1>Sister Financial Hub</h1>
          </div>
          <span className="sample-badge">Illustrative Sample Data</span>
        </div>
        <div className="top-actions">
          <div className="mode-toggle" role="group" aria-label="Walkthrough mode">
            <button
              type="button"
              className={tourActive ? 'active' : ''}
              onClick={onStartTour}
            >
              Start Guided Tour
            </button>
            <button
              type="button"
              className={!tourActive ? 'active' : ''}
              onClick={onExplore}
            >
              Explore Mode
            </button>
          </div>
          <button type="button" className="reset-btn" onClick={resetSample}>
            Reset Sample Numbers
          </button>
        </div>
      </div>
      <div className="legend-strip">
        <span className="legend-swatch input" />
        <span>Light-blue cells are safe to edit</span>
        <span className="legend-swatch formula" />
        <span>White/gray cells are automatic formulas</span>
      </div>
      <div className="formula-bar">
        <div className="name-box">{selected?.address ?? ''}</div>
        <div className="fx-label">fx</div>
        <div className="formula-value" title={formulaText}>
          {formulaText}
        </div>
      </div>
    </header>
  )
}
