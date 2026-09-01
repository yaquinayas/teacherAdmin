import type { AuthSession, TokenResponse } from '../../domain/auth/session'
import { apiConfig } from '../http/apiConfig'
import { HttpError } from '../http/httpError'
import { clearSession, readSession, saveSession } from './sessionStorage'

const RENEWAL_MARGIN_MS = 30_000
let refreshRequest: Promise<AuthSession> | null = null

function isTokenResponse(value: unknown): value is TokenResponse {
  if (!value || typeof value !== 'object') {
    return false
  }

  const response = value as Record<string, unknown>
  return typeof response.access_token === 'string'
    && typeof response.refresh_token === 'string'
    && typeof response.expires_in === 'number'
}

async function requestRefresh(refreshToken: string): Promise<AuthSession> {
  const response = await fetch(`${apiConfig.authBaseUrl}/auth/api/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: refreshToken }),
  })

  if (!response.ok) {
    clearSession()
    throw new HttpError(response.status, 'La sesión no pudo renovarse.')
  }

  const body: unknown = await response.json()
  if (!isTokenResponse(body)) {
    clearSession()
    throw new HttpError(response.status, 'El servicio devolvió una renovación inválida.')
  }

  const session = {
    accessToken: body.access_token,
    refreshToken: body.refresh_token,
    expiresAt: Date.now() + body.expires_in * 1000,
  }
  saveSession(session)
  return session
}

export async function ensureFreshSession(force = false): Promise<AuthSession | null> {
  const session = readSession()
  if (!session) {
    return null
  }

  if (!force && session.expiresAt - Date.now() > RENEWAL_MARGIN_MS) {
    return session
  }

  if (!refreshRequest) {
    refreshRequest = requestRefresh(session.refreshToken).finally(() => {
      refreshRequest = null
    })
  }

  return refreshRequest
}

export const renewalMarginMs = RENEWAL_MARGIN_MS
