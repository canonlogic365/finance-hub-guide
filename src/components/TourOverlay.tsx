import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { TOUR_STEPS } from '../data/tour'
import type { TabId } from '../types'

interface RectBox {
  top: number
  left: number
  width: number
  height: number
}

const CALLOUT_WIDTH = 340
const GAP = 16
const VIEW_PAD = 16

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

function unionTourRect(target: string): RectBox | null {
  const nodes = [...document.querySelectorAll<HTMLElement>(`[data-tour~="${target}"]`)]
  if (nodes.length === 0) return null
  let top = Number.POSITIVE_INFINITY
  let left = Number.POSITIVE_INFINITY
  let right = Number.NEGATIVE_INFINITY
  let bottom = Number.NEGATIVE_INFINITY
  for (const node of nodes) {
    const rect = node.getBoundingClientRect()
    top = Math.min(top, rect.top)
    left = Math.min(left, rect.left)
    right = Math.max(right, rect.right)
    bottom = Math.max(bottom, rect.bottom)
  }
  return { top, left, width: right - left, height: bottom - top }
}

function overlapArea(a: RectBox, b: RectBox) {
  const left = Math.max(a.left, b.left)
  const top = Math.max(a.top, b.top)
  const right = Math.min(a.left + a.width, b.left + b.width)
  const bottom = Math.min(a.top + a.height, b.top + b.height)
  return Math.max(0, right - left) * Math.max(0, bottom - top)
}

function placeCallout(
  spot: RectBox,
  viewportW: number,
  viewportH: number,
  calloutW: number,
  calloutH: number,
) {
  const candidates = [
    { left: spot.left + spot.width + GAP, top: spot.top },
    { left: spot.left - calloutW - GAP, top: spot.top },
    { left: spot.left, top: spot.top + spot.height + GAP },
    { left: spot.left, top: spot.top - calloutH - GAP },
    { left: viewportW - calloutW - VIEW_PAD, top: VIEW_PAD },
    { left: VIEW_PAD, top: VIEW_PAD },
    { left: viewportW - calloutW - VIEW_PAD, top: viewportH - calloutH - VIEW_PAD },
    { left: VIEW_PAD, top: viewportH - calloutH - VIEW_PAD },
  ]

  let best = { left: VIEW_PAD, top: VIEW_PAD }
  let bestOverlap = Number.POSITIVE_INFINITY

  for (const candidate of candidates) {
    const left = clamp(candidate.left, VIEW_PAD, Math.max(VIEW_PAD, viewportW - calloutW - VIEW_PAD))
    const top = clamp(candidate.top, VIEW_PAD, Math.max(VIEW_PAD, viewportH - calloutH - VIEW_PAD))
    const box = { left, top, width: calloutW, height: calloutH }
    const area = overlapArea(box, spot)
    if (area === 0) return { left, top }
    if (area < bestOverlap) {
      bestOverlap = area
      best = { left, top }
    }
  }

  return best
}

async function waitForTarget(target: string) {
  for (let i = 0; i < 40; i += 1) {
    if (document.querySelector(`[data-tour~="${target}"]`)) return true
    await new Promise((resolve) => requestAnimationFrame(resolve))
  }
  return false
}

export function TourOverlay({
  stepIndex,
  stageRef,
  zoomLayerRef,
  onTab,
  onBack,
  onNext,
  onExit,
}: {
  stepIndex: number
  stageRef: RefObject<HTMLDivElement | null>
  zoomLayerRef: RefObject<HTMLDivElement | null>
  onTab: (tab: TabId) => void
  onBack: () => void
  onNext: () => void
  onExit: () => void
}) {
  const step = TOUR_STEPS[stepIndex]
  const calloutRef = useRef<HTMLElement | null>(null)
  const [spot, setSpot] = useState<RectBox | null>(null)
  const [callout, setCallout] = useState({ left: 24, top: 24 })
  const [ready, setReady] = useState(false)

  const applyZoom = (scale: number, tx: number, ty: number) => {
    const layer = zoomLayerRef.current
    if (!layer) return
    layer.style.transformOrigin = '0 0'
    layer.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`
  }

  const measureAndZoom = () => {
    const stage = stageRef.current
    const layer = zoomLayerRef.current
    if (!stage || !layer || !step) return false

    layer.style.transition = 'none'
    applyZoom(1, 0, 0)
    stage.scrollTop = 0
    stage.scrollLeft = 0
    void layer.offsetHeight

    const targetRect = unionTourRect(step.target)
    if (!targetRect) {
      layer.style.transition = ''
      return false
    }

    const stageRect = stage.getBoundingClientRect()
    const layerRect = layer.getBoundingClientRect()
    const wideTarget = targetRect.width > stageRect.width - (CALLOUT_WIDTH + 48)
    const reservedTop = wideTarget ? 300 : 24
    const availW = Math.max(stageRect.width - 48, 160)
    const availH = Math.max(stageRect.height - reservedTop - 24, 160)
    const fitScale = Math.min(
      availW / Math.max(targetRect.width, 1),
      availH / Math.max(targetRect.height, 1),
    )

    let scale = 1.22
    if (fitScale >= 1.3) scale = 1.3
    else if (fitScale >= 1.15) scale = Math.min(1.28, Math.max(1.15, fitScale * 0.98))
    else scale = clamp(fitScale * 0.98, 0.7, 1.15)

    const cx = targetRect.left - layerRect.left + targetRect.width / 2
    const cy = targetRect.top - layerRect.top + targetRect.height / 2
    const stageCenterX = stageRect.left + stageRect.width / 2
    const stageCenterY = stageRect.top + stageRect.height / 2
    let tx = stageCenterX - layerRect.left - cx * scale
    let ty = stageCenterY - layerRect.top - cy * scale

    const zoomedW = targetRect.width * scale
    const zoomedH = targetRect.height * scale
    const targetRight = targetRect.left + targetRect.width
    const targetBottom = targetRect.top + targetRect.height
    const minTx = stageRect.left - layerRect.left + 16 - (targetRect.left - layerRect.left) * scale
    const maxTx = stageRect.right - layerRect.left - 16 - (targetRight - layerRect.left) * scale
    const minTy = stageRect.top - layerRect.top + 16 - (targetRect.top - layerRect.top) * scale
    const maxTy = stageRect.bottom - layerRect.top - 16 - (targetBottom - layerRect.top) * scale
    if (zoomedW <= stageRect.width - 32) tx = clamp(tx, Math.min(minTx, maxTx), Math.max(minTx, maxTx))
    if (zoomedH <= stageRect.height - 32) ty = clamp(ty, Math.min(minTy, maxTy), Math.max(minTy, maxTy))

    const calloutGutter = CALLOUT_WIDTH + GAP + 8
    const calloutBand = 300
    const predictedLeft = layerRect.left + tx + (targetRect.left - layerRect.left) * scale
    const predictedRight = predictedLeft + zoomedW
    const leftRoom = predictedLeft
    const rightRoom = window.innerWidth - predictedRight
    if (leftRoom < calloutGutter && rightRoom < calloutGutter) {
      if (leftRoom + rightRoom >= calloutGutter) {
        tx += calloutGutter - rightRoom
      } else {
        ty = stageRect.top - layerRect.top + calloutBand - (targetRect.top - layerRect.top) * scale
      }
      if (zoomedW <= stageRect.width - 32) tx = clamp(tx, Math.min(minTx, maxTx), Math.max(minTx, maxTx))
      if (zoomedH <= stageRect.height - calloutBand - 16) {
        ty = clamp(ty, Math.min(minTy, maxTy), Math.max(minTy, maxTy))
      }
    }

    layer.style.transition = ''
    applyZoom(scale, tx, ty)
    return true
  }

  const refreshSpotlight = () => {
    const rect = unionTourRect(step.target)
    if (!rect) return
    const pad = 8
    const nextSpot = {
      top: rect.top - pad,
      left: rect.left - pad,
      width: rect.width + pad * 2,
      height: rect.height + pad * 2,
    }
    const calloutBox = calloutRef.current?.getBoundingClientRect()
    const calloutH = calloutBox?.height ?? 280
    const calloutW = calloutBox?.width ?? CALLOUT_WIDTH
    setSpot(nextSpot)
    setCallout(placeCallout(nextSpot, window.innerWidth, window.innerHeight, calloutW, calloutH))
    setReady(true)
  }

  useLayoutEffect(() => {
    if (!step) return
    setReady(false)
    onTab(step.tab)
  }, [step, onTab])

  useEffect(() => {
    if (!step) return
    let cancelled = false
    const run = async () => {
      await waitForTarget(step.target)
      if (cancelled) return
      measureAndZoom()
      window.setTimeout(() => {
        if (!cancelled) refreshSpotlight()
      }, 480)
    }
    void run()
    const onResize = () => {
      measureAndZoom()
      window.setTimeout(refreshSpotlight, 480)
    }
    window.addEventListener('resize', onResize)
    return () => {
      cancelled = true
      window.removeEventListener('resize', onResize)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIndex, step?.tab])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        onNext()
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        onBack()
      } else if (event.key === 'Escape') {
        event.preventDefault()
        onExit()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onBack, onNext, onExit])

  const panes = useMemo(() => {
    if (!spot) return null
    const top = clamp(spot.top, 0, window.innerHeight)
    const left = clamp(spot.left, 0, window.innerWidth)
    const right = clamp(spot.left + spot.width, 0, window.innerWidth)
    const bottom = clamp(spot.top + spot.height, 0, window.innerHeight)
    const height = Math.max(bottom - top, 0)
    return (
      <>
        <div className="tour-dim" style={{ top: 0, left: 0, right: 0, height: top }} />
        <div className="tour-dim" style={{ top: bottom, left: 0, right: 0, bottom: 0 }} />
        <div className="tour-dim" style={{ top, left: 0, width: left, height }} />
        <div className="tour-dim" style={{ top, left: right, right: 0, height }} />
      </>
    )
  }, [spot])

  if (!step) return null

  return (
    <div className={`tour-root ${ready ? 'ready' : ''}`} aria-live="polite">
      {panes}
      {spot && (
        <div
          className="tour-spotlight"
          style={{
            top: spot.top,
            left: spot.left,
            width: spot.width,
            height: spot.height,
          }}
        />
      )}
      <aside
        ref={calloutRef}
        className="tour-callout"
        style={{ left: callout.left, top: callout.top, width: CALLOUT_WIDTH }}
      >
        <div className="tour-progress">
          Step {stepIndex + 1} of {TOUR_STEPS.length}
        </div>
        <h2>{step.title}</h2>
        <span className={`status-pill status-${step.status.startsWith('Safe') ? 'edit' : step.status.startsWith('Auto') ? 'formula' : 'overview'}`}>
          {step.status}
        </span>
        <p>{step.body}</p>
        <div className="tour-buttons">
          <button type="button" onClick={onBack} disabled={stepIndex === 0}>
            Back
          </button>
          <button type="button" className="primary" onClick={onNext}>
            {stepIndex === TOUR_STEPS.length - 1 ? 'Finish' : 'Next'}
          </button>
        </div>
        <button type="button" className="exit-link" onClick={onExit}>
          Exit to Explore Mode
        </button>
      </aside>
    </div>
  )
}
