import type { AuthSession } from '../../domain/auth/session'

const SESSION_KEY = 'activity-tracking-admin.session'
const SESSION_CHANGE_EVENT = 'activity-tracking-admin:session-change'

function isAuthSession(value: unknown): value is AuthSession {
  if (!value || typeof value !== 'object') {
    return false
  }

  const session = value as Record<string, unknown>
  return typeof session.accessToken === 'string'
    && typeof session.refreshToken === 'string'
    && typeof session.expiresAt === 'number'
}

export function readSession(): AuthSession | null {
  const value = window.sessionStorage.getItem(SESSION_KEY)
  if (!value) {
    return null
  }

  try {
    const session: unknown = JSON.parse(value)
    if (isAuthSession(session)) {
      return session
    }
  } catch {
    // La entrada corrupta se elimina abajo.
  }

  window.sessionStorage.removeItem(SESSION_KEY)
  return null
}

export function saveSession(session: AuthSession) {
  window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
  window.dispatchEvent(new CustomEvent<AuthSession>(SESSION_CHANGE_EVENT, { detail: session }))
}

export function clearSession() {
  window.sessionStorage.removeItem(SESSION_KEY)
  window.dispatchEvent(new CustomEvent<AuthSession | null>(SESSION_CHANGE_EVENT, { detail: null }))
}

export function subscribeToSessionChanges(listener: (session: AuthSession | null) => void) {
  const handleChange = (event: Event) => {
    listener((event as CustomEvent<AuthSession | null>).detail)
  }

  window.addEventListener(SESSION_CHANGE_EVENT, handleChange)
  return () => window.removeEventListener(SESSION_CHANGE_EVENT, handleChange)
}
