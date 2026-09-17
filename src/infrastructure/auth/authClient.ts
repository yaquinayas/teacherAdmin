import type {
  AuthenticatedUser,
  AuthSession,
  LoginCredentials,
  TokenResponse,
} from '../../domain/auth/session'
import { apiConfig } from '../http/apiConfig'
import { authenticatedFetch } from '../http/authenticatedFetch'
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

interface MeResponse {
  user_id: string
  email: string
  perms?: string[]
  role_id?: string[]
}

function isMeResponse(value: unknown): value is MeResponse {
  if (!value || typeof value !== 'object') {
    return false
  }

  const response = value as Record<string, unknown>
  const perms = Array.isArray(response.perms) ? response.perms : []
  const roleIds = Array.isArray(response.role_id) ? response.role_id : []

  return typeof response.user_id === 'string'
    && typeof response.email === 'string'
    && ((perms.length === 0 && roleIds.length === 0) || (
      perms.every((permissionId) => typeof permissionId === 'string')
      || roleIds.every((permissionId) => typeof permissionId === 'string')))
}

export async function getAuthenticatedUser(): Promise<AuthenticatedUser> {
  const response = await authenticatedFetch(`${apiConfig.authBaseUrl}/auth/api/me`)

  if (!response.ok) {
    throw new HttpError(response.status, await getErrorMessage(response))
  }

  const body: unknown = await response.json()
  if (!isMeResponse(body)) {
    throw new HttpError(response.status, 'El servicio devolvió una identidad inválida.')
  }

  const permissionIds = Array.isArray(body.perms)
    ? body.perms
    : Array.isArray(body.role_id)
      ? body.role_id
      : []

  return {
    userId: body.user_id,
    email: body.email,
    permissionIds,
  }
}
