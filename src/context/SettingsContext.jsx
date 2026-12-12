import { useCallback, useEffect, useMemo, useState } from 'react'
import { settingsApi } from '@/api/settingsApi'
import { SettingsContext } from '@/context/settingsContextObject'
import { useAuth } from '@/hooks/useAuth'

/** Hotel settings (rates, bill header). Loaded after login, refreshed after an admin saves them. */
export function SettingsProvider({ children }) {
  const { isAuthenticated } = useAuth()
  const [settings, setSettings] = useState(null)

  const reload = useCallback(() => settingsApi.get().then((s) => {
    setSettings(s)
    return s
  }), [])

  useEffect(() => {
    if (isAuthenticated) reload().catch(() => {})
  }, [isAuthenticated, reload])

  const value = useMemo(() => ({ settings, reload, setSettings }), [settings, reload])
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}
