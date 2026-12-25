import { TAB_IDS, TAB_LABELS, type TabId } from '../types'

export function TabStrip({
  tab,
  onChange,
  locked,
}: {
  tab: TabId
  onChange: (tab: TabId) => void
  locked: boolean
}) {
  return (
    <nav className="tab-strip" aria-label="Sheet tabs">
      <div className="tab-strip-controls" aria-hidden="true">
        <span>☰</span>
        <span>‹</span>
        <span>›</span>
        <span>+</span>
      </div>
      {TAB_IDS.map((id) => (
        <button
          key={id}
          type="button"
          className={`sheet-tab ${tab === id ? 'active' : ''}`}
          onClick={() => {
            if (!locked) onChange(id)
          }}
          disabled={locked}
        >
          {TAB_LABELS[id]}
        </button>
      ))}
    </nav>
  )
}
