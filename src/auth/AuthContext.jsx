import { useCallback, useMemo, useState } from 'react'
import {
  clearStaffSession,
  credentialsMatch,
  readStaffSession,
  STAFF_EMAIL,
  writeStaffSession,
} from '@/lib/auth'
import { AuthContext } from '@/auth/useAuth'

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => readStaffSession())

  const login = useCallback(async (email, password) => {
    await new Promise((resolve) => setTimeout(resolve, 450))
    if (!credentialsMatch(email, password)) {
      return { ok: false, error: 'Incorrect email or password.' }
    }
    const next = writeStaffSession(STAFF_EMAIL)
    setSession(next)
    return { ok: true }
  }, [])

  const logout = useCallback(() => {
    clearStaffSession()
    setSession(null)
  }, [])

  const value = useMemo(
    () => ({
      session,
      isAuthenticated: Boolean(session?.authenticated),
      login,
      logout,
    }),
    [session, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
