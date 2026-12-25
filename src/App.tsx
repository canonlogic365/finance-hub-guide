import { useCallback, useRef, useState } from 'react'
import { TabStrip } from './components/TabStrip'
import { TopBar } from './components/TopBar'
import { TourOverlay } from './components/TourOverlay'
import { TOUR_STEPS } from './data/tour'
import { HubProvider, useHub } from './state/HubContext'
import { AccountsTab } from './tabs/AccountsTab'
import { AdvisorTab } from './tabs/AdvisorTab'
import { BudgetTab } from './tabs/BudgetTab'
import { CsvTab } from './tabs/CsvTab'
import { DashboardTab } from './tabs/DashboardTab'
import { DebtsTab } from './tabs/DebtsTab'
import { GoalsTab } from './tabs/GoalsTab'
import { IntakeTab } from './tabs/IntakeTab'

function ActiveSheet() {
  const { tab } = useHub()
  if (tab === 'dashboard') return <DashboardTab />
  if (tab === 'intake') return <IntakeTab />
  if (tab === 'accounts') return <AccountsTab />
  if (tab === 'debts') return <DebtsTab />
  if (tab === 'budget') return <BudgetTab />
  if (tab === 'goals') return <GoalsTab />
  if (tab === 'csv') return <CsvTab />
  return <AdvisorTab />
}

function Shell() {
  const { tab, setTab } = useHub()
  const [tourActive, setTourActive] = useState(false)
  const [stepIndex, setStepIndex] = useState(0)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const zoomLayerRef = useRef<HTMLDivElement | null>(null)

  const resetZoom = () => {
    const layer = zoomLayerRef.current
    const stage = stageRef.current
    if (layer) layer.style.transform = 'none'
    if (stage) {
      stage.scrollTop = 0
      stage.scrollLeft = 0
    }
  }

  const startTour = () => {
    setStepIndex(0)
    setTourActive(true)
  }

  const exitTour = useCallback(() => {
    setTourActive(false)
    resetZoom()
  }, [])

  const onNext = useCallback(() => {
    setStepIndex((current) => {
      if (current >= TOUR_STEPS.length - 1) {
        setTourActive(false)
        resetZoom()
        return current
      }
      return current + 1
    })
  }, [])

  const onBack = useCallback(() => {
    setStepIndex((current) => Math.max(current - 1, 0))
  }, [])

  const onTab = useCallback(
    (next: typeof tab) => {
      setTab(next)
    },
    [setTab],
  )

  return (
    <div className={`app-shell ${tourActive ? 'tour-on' : ''}`}>
      <TopBar tourActive={tourActive} onStartTour={startTour} onExplore={exitTour} />
      <div className="sheet-stage" ref={stageRef}>
        <div className="sheet-zoom-layer" ref={zoomLayerRef}>
          <ActiveSheet />
        </div>
      </div>
      <TabStrip tab={tab} onChange={setTab} locked={tourActive} />
      {tourActive && (
        <TourOverlay
          stepIndex={stepIndex}
          stageRef={stageRef}
          zoomLayerRef={zoomLayerRef}
          onTab={onTab}
          onBack={onBack}
          onNext={onNext}
          onExit={exitTour}
        />
      )}
    </div>
  )
}

export default function App() {
  return (
    <HubProvider>
      <Shell />
    </HubProvider>
  )
}
