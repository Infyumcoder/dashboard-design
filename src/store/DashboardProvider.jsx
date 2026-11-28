import { useCallback, useEffect, useMemo, useReducer, useState } from 'react'
import { DashboardContext } from './DashboardContext'
import { reducer, loadInitialState, saveState } from './reducer'

export default function DashboardProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitialState)
  const [toast, setToast] = useState(null)

  // persist projects + members
  useEffect(() => {
    saveState(state)
  }, [state])

  // auto-hide toast
  useEffect(() => {
    if (!toast) return undefined
    const id = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(id)
  }, [toast])

  // respects Settings → Notifications → "Pop-up messages"; `force` is for confirmations
  // the user must see (e.g. turning pop-ups back on)
  const toastsOn = state.settings.notifications.toasts
  const notify = useCallback(
    (message, { force = false } = {}) => {
      if (toastsOn || force) setToast({ id: Date.now(), message })
    },
    [toastsOn],
  )

  const stats = useMemo(() => {
    const count = (s) => state.projects.filter((p) => p.status === s).length
    return {
      total: state.projects.length,
      ended: count('ended'),
      running: count('running'),
      pending: count('pending'),
    }
  }, [state.projects])

  const value = useMemo(
    () => ({ state, dispatch, stats, notify, toast }),
    [state, stats, notify, toast],
  )

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>
}
