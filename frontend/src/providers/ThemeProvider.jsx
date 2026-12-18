import { useEffect, useLayoutEffect, useState } from 'react'
import { ThemeContext, useMedia } from '@/hooks/useTheme'
import { darkQuery, normalizePreference, persistTheme, readTheme, resolveTheme, storageKey } from '@/config/theme'

export default function ThemeProvider({ children }) {
  const [theme, setPreference] = useState(readTheme)
  const systemDark = useMedia(darkQuery)
  const reducedMotion = useMedia('(prefers-reduced-motion: reduce)')
  const resolvedTheme = resolveTheme(theme, systemDark)

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme
  }, [resolvedTheme])

  useEffect(() => {
    function sync(event) {
      if (event.key === storageKey || event.key === null) setPreference(readTheme())
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  function setTheme(next) {
    const value = normalizePreference(next)
    setPreference(value)
    persistTheme(value)
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme, resolvedTheme, reducedMotion }}>
      {children}
    </ThemeContext.Provider>
  )
}
