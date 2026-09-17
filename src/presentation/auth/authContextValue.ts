import { createContext } from 'react'

import type { AuthenticatedUser, AuthSession, LoginCredentials } from '../../domain/auth/session'

export interface AuthContextValue {
  session: AuthSession | null
  user: AuthenticatedUser | null
  isLoadingSession: boolean
  isAdmin: boolean
  accessDenied: boolean
  hasPermission: (permission: string) => boolean
  login: (credentials: LoginCredentials) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
