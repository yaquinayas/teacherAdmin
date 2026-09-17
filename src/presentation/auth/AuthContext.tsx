import { useEffect, useMemo, useState, type ReactNode } from 'react'

import type { AuthenticatedUser, AuthSession } from '../../domain/auth/session'
import { getAuthenticatedUser, login as requestLogin } from '../../infrastructure/auth/authClient'
import { ensureFreshSession, renewalMarginMs } from '../../infrastructure/auth/refreshSession'
import {
  clearSession,
  readSession,
  saveSession,
  subscribeToSessionChanges,
} from '../../infrastructure/auth/sessionStorage'
import { apiConfig } from '../../infrastructure/http/apiConfig'
import { subscribeToAccessDenied } from '../../infrastructure/http/authorizationEvents'
import { AuthContext, type AuthContextValue } from './authContextValue'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() => readSession())
  const [user, setUser] = useState<AuthenticatedUser | null>(null)
  const [isLoadingSession, setIsLoadingSession] = useState(Boolean(session))
  const [accessDenied, setAccessDenied] = useState(false)

  useEffect(() => subscribeToSessionChanges((nextSession) => {
    setSession(nextSession)
    if (!nextSession) {
      setUser(null)
      setIsLoadingSession(false)
    }
  }), [])

  useEffect(() => subscribeToAccessDenied(() => setAccessDenied(true)), [])

  useEffect(() => {
    if (!session) {
      return
    }

    let isCurrent = true

    getAuthenticatedUser()
      .then((authenticatedUser) => {
        if (isCurrent) {
          setUser(authenticatedUser)
        }
      })
      .catch(() => {
        if (isCurrent) {
          clearSession()
          setSession(null)
          setUser(null)
        }
      })
      .finally(() => {
        if (isCurrent) {
          setIsLoadingSession(false)
        }
      })

    return () => {
      isCurrent = false
    }
  }, [session])

  useEffect(() => {
    if (!session) {
      return
    }

    const delay = Math.max(0, session.expiresAt - Date.now() - renewalMarginMs)
    const timeoutId = window.setTimeout(() => {
      void ensureFreshSession(true).catch(() => undefined)
    }, delay)

    return () => window.clearTimeout(timeoutId)
  }, [session])

  const isAdmin = user?.permissionIds.some((permissionId) => (
    apiConfig.adminPermissionIds.includes(permissionId)
    || ['users.', 'roles.', 'permissions.'].some((prefix) => permissionId.startsWith(prefix))
  )) ?? false

  const value = useMemo<AuthContextValue>(() => ({
    session,
    user,
    isLoadingSession,
    isAdmin,
    accessDenied,
    hasPermission: (permission) => user?.permissionIds.includes(permission) ?? false,
    login: async (credentials) => {
      const nextSession = await requestLogin(credentials)
      saveSession(nextSession)
      setUser(null)
      setIsLoadingSession(true)
      setAccessDenied(false)
      setSession(nextSession)
    },
    logout: () => {
      clearSession()
      setSession(null)
      setUser(null)
      setAccessDenied(false)
    },
  }), [accessDenied, isAdmin, isLoadingSession, session, user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
