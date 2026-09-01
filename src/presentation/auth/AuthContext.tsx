import { useMemo, useState, type ReactNode } from 'react'

import type { AuthSession } from '../../domain/auth/session'
import { login as requestLogin } from '../../infrastructure/auth/authClient'
import { clearSession, readSession, saveSession } from '../../infrastructure/auth/sessionStorage'
import { AuthContext, type AuthContextValue } from './authContextValue'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() => readSession())

  const value = useMemo<AuthContextValue>(() => ({
    session,
    login: async (credentials) => {
      const nextSession = await requestLogin(credentials)
      saveSession(nextSession)
      setSession(nextSession)
    },
    logout: () => {
      clearSession()
      setSession(null)
    },
  }), [session])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
