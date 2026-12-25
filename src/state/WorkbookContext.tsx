import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { createSampleInputs } from '../data/sampleInputs'
import { WorkbookEngine, type InputMap } from '../engine/eval'
import type { TabId } from '../types'

export interface SelectedCell {
  tab: TabId
  address: string
  formula: string
  isFormula: boolean
}

interface WorkbookContextValue {
  tab: TabId
  setTab: (tab: TabId) => void
  inputs: InputMap
  engine: WorkbookEngine
  selected: SelectedCell | null
  selectCell: (tab: TabId, address: string) => void
  setInput: (tab: TabId, address: string, value: string) => void
  resetSample: () => void
}

const WorkbookContext = createContext<WorkbookContextValue | null>(null)

export function WorkbookProvider({ children }: { children: ReactNode }) {
  const [tab, setTab] = useState<TabId>('dashboard')
  const [inputs, setInputs] = useState<InputMap>(() => createSampleInputs())
  const [selected, setSelected] = useState<SelectedCell | null>(null)

  const engine = useMemo(() => new WorkbookEngine(inputs), [inputs])

  const selectCell = useCallback(
    (nextTab: TabId, address: string) => {
      const cell = engine.cell(nextTab, address)
      setSelected({
        tab: nextTab,
        address,
        formula: engine.formulaText(nextTab, address),
        isFormula: Boolean(cell?.entered.startsWith('=')),
      })
    },
    [engine],
  )

  const setInput = (nextTab: TabId, address: string, value: string) => {
    setInputs((current) => ({
      ...current,
      [nextTab]: { ...current[nextTab], [address]: value },
    }))
  }

  const resetSample = () => {
    setInputs(createSampleInputs())
  }

  return (
    <WorkbookContext.Provider
      value={{ tab, setTab, inputs, engine, selected, selectCell, setInput, resetSample }}
    >
      {children}
    </WorkbookContext.Provider>
  )
}

export function useWorkbook() {
  const value = useContext(WorkbookContext)
  if (!value) throw new Error('useWorkbook must be used within WorkbookProvider')
  return value
}
