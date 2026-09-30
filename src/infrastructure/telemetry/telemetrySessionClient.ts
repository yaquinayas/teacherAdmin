import type { TelemetrySession, TelemetrySessionPage, TelemetryTimelinePage } from '../../domain/telemetry/telemetrySession'
import { authenticatedFetch } from '../http/authenticatedFetch'
import { apiConfig } from '../http/apiConfig'
import { HttpError } from '../http/httpError'

export interface TelemetrySessionFilters {
  teacherId: string
  status: string
  startedFrom: string
  startedTo: string
  page: number
  pageSize: number
}

export interface TelemetryTimelineFilters {
  eventType: string
  occurredFrom: string
  occurredTo: string
  page: number
  pageSize: number
}

async function telemetryRequest<T>(path: string): Promise<T> {
  const response = await authenticatedFetch(`${apiConfig.telemetryBaseUrl}${path}`)
  if (!response.ok) {
    const message = await response.text().catch(() => '')
    throw new HttpError(response.status, message || 'No fue posible completar la solicitud de telemetría.')
  }
  return response.json() as Promise<T>
}

function query(filters: TelemetrySessionFilters) {
  const params = new URLSearchParams({ page: String(filters.page), page_size: String(filters.pageSize) })
  if (filters.teacherId) params.set('teacher_id', filters.teacherId)
  if (filters.status) params.set('status', filters.status)
  if (filters.startedFrom) params.set('started_from', filters.startedFrom)
  if (filters.startedTo) params.set('started_to', filters.startedTo)
  return params.toString()
}

export const listTelemetrySessions = (filters: TelemetrySessionFilters) => telemetryRequest<TelemetrySessionPage>(`/admin/telemetry_sessions?${query(filters)}`)
export const getTelemetrySession = (id: string) => telemetryRequest<TelemetrySession>(`/admin/telemetry_sessions/${id}`)

export function getTelemetryTimeline(id: string, filters: TelemetryTimelineFilters) {
  const params = new URLSearchParams({ page: String(filters.page), page_size: String(filters.pageSize) })
  if (filters.eventType.trim()) params.set('event_type', filters.eventType.trim())
  if (filters.occurredFrom) params.set('occurred_from', filters.occurredFrom)
  if (filters.occurredTo) params.set('occurred_to', filters.occurredTo)
  return telemetryRequest<TelemetryTimelinePage>(`/admin/telemetry_sessions/${id}/timeline?${params}`)
}
