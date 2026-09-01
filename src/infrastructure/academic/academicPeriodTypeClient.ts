import type {
  AcademicPeriodType,
  AcademicPeriodTypeInput,
} from '../../domain/academic/academicPeriodType'
import { activityApiRequest, buildListQuery } from '../http/activityApiClient'

export interface AcademicListFilters {
  active: string
  search: string
  limit: number
  offset: number
}

export function listAcademicPeriodTypes(filters: AcademicListFilters) {
  return activityApiRequest<AcademicPeriodType[]>(
    `/academic-period-types?${buildListQuery(filters)}`,
  )
}

export function getAcademicPeriodType(id: string) {
  return activityApiRequest<AcademicPeriodType>(`/academic-period-types/${id}`)
}

export function createAcademicPeriodType(input: AcademicPeriodTypeInput) {
  return activityApiRequest<AcademicPeriodType>('/academic-period-types', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function updateAcademicPeriodType(id: string, input: AcademicPeriodTypeInput) {
  return activityApiRequest<AcademicPeriodType>(`/academic-period-types/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  })
}

export function setAcademicPeriodTypeStatus(id: string, active: boolean) {
  return activityApiRequest<AcademicPeriodType>(`/academic-period-types/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ active }),
  })
}

export function deleteAcademicPeriodType(id: string) {
  return activityApiRequest<void>(`/academic-period-types/${id}`, { method: 'DELETE' })
}
