import { createContext, useContext, useCallback, useState } from 'react'
import type { ReactNode } from 'react'
import type { GlobalState, Locale, ThemeMode } from '@/types'
import { defaultGlobalState, applyGlobalState } from '@/lib/theme'

type GlobalStateUpdater = (patch: Partial<GlobalState>) => void

const StateContext = createContext<GlobalState>(defaultGlobalState)
const DispatchContext = createContext<GlobalStateUpdater>(() => {})

export function useGlobalState() {
  return useContext(StateContext)
}

export function useGlobalDispatch() {
  return useContext(DispatchContext)
}

type ProviderProps = {
  value: GlobalState
  onChange?: GlobalStateUpdater
  children: ReactNode
}

export function GlobalStateProvider({ value, onChange, children }: ProviderProps) {
  const dispatch = useCallback<GlobalStateUpdater>(
    (patch) => { onChange?.(patch) },
    [onChange],
  )

  return (
    <StateContext.Provider value={value}>
      <DispatchContext.Provider value={dispatch}>
        {children}
      </DispatchContext.Provider>
    </StateContext.Provider>
  )
}

export function useStandaloneGlobalState() {
  const [state, setState] = useState<GlobalState>(() => {
    applyGlobalState(defaultGlobalState)
    return defaultGlobalState
  })

  const update = useCallback((patch: Partial<GlobalState>) => {
    setState((prev) => {
      const next = { ...prev, ...patch }
      applyGlobalState(next)
      return next
    })
  }, [])

  return { state, update }
}

export { StateContext as GlobalStateContext }
