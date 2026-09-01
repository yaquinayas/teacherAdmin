import type { AuthSession, LoginCredentials, TokenResponse } from '../../domain/auth/session'
import { apiConfig } from '../http/apiConfig'
import { HttpError } from '../http/httpError'

function isTokenResponse(value: unknown): value is TokenResponse {
  if (!value || typeof value !== 'object') {
    return false
  }

  const response = value as Record<string, unknown>
  return typeof response.access_token === 'string'
    && typeof response.refresh_token === 'string'
    && typeof response.expires_in === 'number'
}

async function getErrorMessage(response: Response) {
  const contentType = response.headers.get('content-type') ?? ''

  if (contentType.includes('application/json')) {
    const body: unknown = await response.json().catch(() => null)
    if (body && typeof body === 'object' && 'message' in body) {
      const message = (body as { message?: unknown }).message
      if (typeof message === 'string') {
        return message
      }
    }
  }

  const message = await response.text().catch(() => '')
  return message || 'No fue posible completar la solicitud.'
}

export async function login(credentials: LoginCredentials): Promise<AuthSession> {
  const response = await fetch(`${apiConfig.authBaseUrl}/auth/api/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  })

  if (!response.ok) {
    throw new HttpError(response.status, await getErrorMessage(response))
  }

  const body: unknown = await response.json()
  if (!isTokenResponse(body)) {
    throw new HttpError(response.status, 'El servicio devolvió una respuesta de sesión inválida.')
  }

  return {
    accessToken: body.access_token,
    refreshToken: body.refresh_token,
    expiresAt: Date.now() + body.expires_in * 1000,
  }
}
