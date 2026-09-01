import type { AcademicPeriod, AcademicPeriodInput } from '../../domain/academic/academicPeriod'
import { activityApiRequest, buildListQuery } from '../http/activityApiClient'
import type { AcademicListFilters } from './academicPeriodTypeClient'

export function listAcademicPeriods(filters: AcademicListFilters) {
  return activityApiRequest<AcademicPeriod[]>(`/academic-periods?${buildListQuery(filters)}`)
}

export function getAcademicPeriod(id: string) {
  return activityApiRequest<AcademicPeriod>(`/academic-periods/${id}`)
}

export function createAcademicPeriod(input: AcademicPeriodInput) {
  return activityApiRequest<AcademicPeriod>('/academic-periods', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function updateAcademicPeriod(id: string, input: AcademicPeriodInput) {
  return activityApiRequest<AcademicPeriod>(`/academic-periods/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  })
}

export function setAcademicPeriodStatus(id: string, active: boolean) {
  return activityApiRequest<AcademicPeriod>(`/academic-periods/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ active }),
  })
}

export function deleteAcademicPeriod(id: string) {
  return activityApiRequest<void>(`/academic-periods/${id}`, { method: 'DELETE' })
}
