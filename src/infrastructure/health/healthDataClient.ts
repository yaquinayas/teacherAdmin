import type { HealthDataResult, HealthDataType, HealthQuality, HealthTimeBasis } from '../../domain/health/healthData'
import { activityApiRequest } from '../http/activityApiClient'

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

export function getHealthData(filters: HealthDataFilters) {
  const query = new URLSearchParams({
    teacher_id: filters.teacherId,
    data_type: filters.dataType,
    from: filters.from,
    to: filters.to,
    time_basis: filters.timeBasis,
    quality: filters.quality,
    limit: String(filters.limit),
    offset: String(filters.offset),
  })
  if (filters.dataOrigin.trim()) query.set('data_origin', filters.dataOrigin.trim())
  return activityApiRequest<HealthDataResult>(`/health-data?${query}`)
}
