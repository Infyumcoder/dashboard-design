import { useCallback, useEffect, useMemo, useReducer, useState } from 'react'
import { DashboardContext } from './DashboardContext'
import { reducer, loadInitialState, saveState } from './reducer'

const prefersDark = () => globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false

export default function DashboardProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitialState)
  const [toast, setToast] = useState(null)
  const [systemDark, setSystemDark] = useState(prefersDark)

  // follow the OS setting while the theme is "system"
  useEffect(() => {
    const mq = globalThis.matchMedia?.('(prefers-color-scheme: dark)')
    if (!mq) return undefined
    const onChange = (e) => setSystemDark(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const themePref = state.settings.preferences.theme
  const theme = themePref === 'system' ? (systemDark ? 'dark' : 'light') : themePref === 'dark' ? 'dark' : 'light'

  // apply the theme to <html>; animate colours only when switching, not on first load
  useEffect(() => {
    const root = document.documentElement
    if (root.dataset.theme === theme) return undefined
    const first = !root.dataset.theme
    if (!first) root.classList.add('theme-anim')
    root.dataset.theme = theme
    const id = setTimeout(() => root.classList.remove('theme-anim'), 300)
    return () => clearTimeout(id)
  }, [theme])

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
    () => ({ state, dispatch, stats, notify, toast, theme }),
    [state, stats, notify, toast, theme],
  )

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>
}
