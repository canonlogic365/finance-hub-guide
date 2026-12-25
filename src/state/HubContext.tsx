import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { cloneSampleState } from '../data/sample'
import { computeHub, type HubComputed } from '../lib/formulas'
import type { HubState, SelectedCell, TabId } from '../types'

interface HubContextValue {
  state: HubState
  computed: HubComputed
  tab: TabId
  setTab: (tab: TabId) => void
  selected: SelectedCell | null
  setSelected: (cell: SelectedCell | null) => void
  update: (recipe: (draft: HubState) => void) => void
  resetSample: () => void
}

const HubContext = createContext<HubContextValue | null>(null)

export function HubProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<HubState>(() => cloneSampleState())
  const [tab, setTab] = useState<TabId>('dashboard')
  const [selected, setSelected] = useState<SelectedCell | null>(null)

  const computed = useMemo(() => computeHub(state), [state])

  const update = useCallback((recipe: (draft: HubState) => void) => {
    setState((prev) => {
      const next = structuredClone(prev)
      recipe(next)
      return next
    })
  }, [])

  const resetSample = useCallback(() => {
    setState(cloneSampleState())
    setSelected(null)
  }, [])

  const value = useMemo(
    () => ({
      state,
      computed,
      tab,
      setTab,
      selected,
      setSelected,
      update,
      resetSample,
    }),
    [state, computed, tab, selected, update, resetSample],
  )

  return <HubContext.Provider value={value}>{children}</HubContext.Provider>
}

export function useHub(): HubContextValue {
  const ctx = useContext(HubContext)
  if (!ctx) throw new Error('useHub must be used within HubProvider')
  return ctx
}
