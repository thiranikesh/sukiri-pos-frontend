import { useCallback, useEffect, useMemo, useState } from 'react'
import { authApi } from '@/api/authApi'
import { storage } from '@/lib/storage'

import { AuthContext } from '@/context/authContextObject'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => (storage.getToken() ? storage.getUser() : null))
  // While true, a stored token is being checked with /auth/me.
  const [initializing, setInitializing] = useState(() => Boolean(storage.getToken()))

  useEffect(() => {
    if (!storage.getToken()) return
    authApi
      .me()
      .then((me) => {
        storage.setUser(me)
        setUser(me)
      })
      .catch(() => {
        // 401 is handled by the axios interceptor (redirect to /login).
      })
      .finally(() => setInitializing(false))
  }, [])

  const login = useCallback(async (username, password) => {
    const res = await authApi.login({ username, password })
    storage.setToken(res.token)
    storage.setUser(res.user)
    setUser(res.user)
    return res.user
  }, [])

  const logout = useCallback(() => {
    storage.clear()
    setUser(null)
  }, [])

  const refreshUser = useCallback(async () => {
    const me = await authApi.me()
    storage.setUser(me)
    setUser(me)
    return me
  }, [])

  const value = useMemo(
    () => ({
      user,
      initializing,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'ADMIN',
      hasRole: (...roles) => Boolean(user && roles.includes(user.role)),
      login,
      logout,
      refreshUser,
    }),
    [user, initializing, login, logout, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
