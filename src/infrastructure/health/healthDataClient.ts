import type { HealthDataResult, HealthDataType, HealthQuality, HealthTimeBasis } from '../../domain/health/healthData'
import { authenticatedFetch } from '../http/authenticatedFetch'
import { apiConfig } from '../http/apiConfig'
import { HttpError } from '../http/httpError'

export interface HealthDataFilters {
  teacherId: string
  dataType: HealthDataType
  from: string
  to: string
  dataOrigin: string
  timeBasis: HealthTimeBasis
  quality: HealthQuality
  limit: number
  offset: number
}

async function wearApiRequest<T>(path: string): Promise<T> {
  const response = await authenticatedFetch(`${apiConfig.wearBaseUrl}${path}`)
  if (!response.ok) {
    const contentType = response.headers.get('content-type') ?? ''
    if (contentType.includes('application/json')) {
      const body: unknown = await response.json().catch(() => null)
      if (body && typeof body === 'object') {
        const record = body as Record<string, unknown>
        const message = typeof record.message === 'string' ? record.message : typeof record.error === 'string' ? record.error : typeof record.detail === 'string' ? record.detail : null
        if (message) throw new HttpError(response.status, message)
      }
    }
    throw new HttpError(response.status, await response.text().catch(() => '') || 'No fue posible completar la solicitud de Wear.')
  }
  return response.json() as Promise<T>
}

export function getHealthData(filters: HealthDataFilters) {
  const query = new URLSearchParams({
    data_type: filters.dataType,
    from: filters.from,
    to: filters.to,
    time_basis: filters.timeBasis,
    quality: filters.quality,
    limit: String(filters.limit),
    offset: String(filters.offset),
  })
  if (filters.teacherId) query.set('teacher_id', filters.teacherId)
  if (filters.dataOrigin.trim()) query.set('data_origin', filters.dataOrigin.trim())
  return wearApiRequest<HealthDataResult>(`/health-data?${query}`)
}
