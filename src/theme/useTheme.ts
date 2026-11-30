import { useCallback, useEffect, useState } from 'react'
import { readStored, writeStored } from '../lib/storage'

export const THEMES = ['dark', 'light'] as const
export type Theme = (typeof THEMES)[number]

const STORAGE_KEY = 'pj-theme'
const THEME_COLOR: Record<Theme, string> = { dark: '#0E0D0C', light: '#F5F0E8' }

export function useTheme(): { theme: Theme; toggleTheme: () => void } {
  const [theme, setTheme] = useState<Theme>(() => readStored(STORAGE_KEY, THEMES, 'dark'))

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme])
    writeStored(STORAGE_KEY, theme)
  }, [theme])

  const toggleTheme = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), [])
  return { theme, toggleTheme }
}
