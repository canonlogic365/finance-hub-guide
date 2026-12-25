import { useCallback, useEffect, useRef, useState } from 'react'
import { MirrorSheet } from './components/MirrorSheet'
import { TabStrip } from './components/TabStrip'
import { TopBar } from './components/TopBar'
import { TourOverlay } from './components/TourOverlay'
import { TOUR_STEPS } from './data/tour'
import { WorkbookProvider, useWorkbook } from './state/WorkbookContext'

function Shell() {
  const { tab, setTab, selectCell } = useWorkbook()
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

  useEffect(() => {
    if (!tourActive) return
    const step = TOUR_STEPS[stepIndex]
    if (!step) return
    setTab(step.tab)
    selectCell(step.tab, step.focus)
  }, [tourActive, stepIndex, setTab, selectCell])

  return (
    <div className={`app-shell ${tourActive ? 'tour-on' : ''}`}>
      <TopBar tourActive={tourActive} onStartTour={startTour} onExplore={exitTour} />
      <div className="sheet-stage" ref={stageRef}>
        <div className="sheet-zoom-layer" ref={zoomLayerRef}>
          <MirrorSheet />
        </div>
      </div>
      <TabStrip tab={tab} onChange={setTab} locked={tourActive} />
      {tourActive && (
        <TourOverlay
          stepIndex={stepIndex}
          stageRef={stageRef}
          zoomLayerRef={zoomLayerRef}
          onTab={setTab}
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
    <WorkbookProvider>
      <Shell />
    </WorkbookProvider>
  )
}
