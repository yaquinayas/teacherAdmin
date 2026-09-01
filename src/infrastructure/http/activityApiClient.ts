import { authenticatedFetch } from './authenticatedFetch'
import { apiConfig } from './apiConfig'
import { HttpError } from './httpError'

async function readErrorMessage(response: Response) {
  const contentType = response.headers.get('content-type') ?? ''

  if (contentType.includes('application/json')) {
    const body: unknown = await response.json().catch(() => null)
    if (body && typeof body === 'object') {
      const record = body as Record<string, unknown>
      if (typeof record.message === 'string') return record.message
      if (typeof record.error === 'string') return record.error
      if (typeof record.detail === 'string') return record.detail
    }
  }

  return await response.text().catch(() => '') || 'No fue posible completar la solicitud.'
}

export async function activityApiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  if (init.body) headers.set('Content-Type', 'application/json')

  const response = await authenticatedFetch(`${apiConfig.activityBaseUrl}${path}`, {
    ...init,
    headers,
  })

  if (!response.ok) {
    throw new HttpError(response.status, await readErrorMessage(response))
  }

  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

export function buildListQuery(filters: {
  active: string
  search: string
  limit: number
  offset: number
}) {
  const query = new URLSearchParams({
    limit: String(filters.limit),
    offset: String(filters.offset),
  })
  if (filters.active) query.set('active', filters.active)
  if (filters.search.trim()) query.set('search', filters.search.trim())
  return query.toString()
}
