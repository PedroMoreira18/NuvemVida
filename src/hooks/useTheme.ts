import { useCallback, useSyncExternalStore } from 'react'

type Theme = 'light' | 'dark'
const KEY = 'nv.theme'
const listeners = new Set<() => void>()

const stored = (): Theme | undefined => {
  try {
    const value = localStorage.getItem(KEY)
    return value === 'light' || value === 'dark' ? value : undefined
  } catch {
    return undefined
  }
}

const current = (): Theme => stored() ?? 'light'

export const applyTheme = () => document.documentElement.classList.toggle('dark', current() === 'dark')

export const useTheme = () => {
  const theme = useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    current,
    () => 'light' as Theme,
  )

  const toggle = useCallback(() => {
    try {
      localStorage.setItem(KEY, current() === 'dark' ? 'light' : 'dark')
    } catch {
      document.documentElement.classList.toggle('dark')
      return
    }
    applyTheme()
    listeners.forEach((l) => l())
  }, [])

  return { theme, toggle }
}
