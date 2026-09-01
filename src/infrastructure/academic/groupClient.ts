import type {
  AcademicGroup,
  CreateGroupInput,
  UpdateGroupInput,
} from '../../domain/academic/group'
import { activityApiRequest, buildListQuery } from '../http/activityApiClient'
import type { AcademicListFilters } from './academicPeriodTypeClient'

export function listGroups(courseId: string, filters: AcademicListFilters) {
  const query = new URLSearchParams(buildListQuery(filters))
  query.set('course_id', courseId)
  return activityApiRequest<AcademicGroup[]>(`/groups?${query.toString()}`)
}

export function getGroup(id: string) {
  return activityApiRequest<AcademicGroup>(`/groups/${id}`)
}

export function createGroup(input: CreateGroupInput) {
  return activityApiRequest<AcademicGroup>('/groups', { method: 'POST', body: JSON.stringify(input) })
}

export function updateGroup(id: string, input: UpdateGroupInput) {
  return activityApiRequest<AcademicGroup>(`/groups/${id}`, { method: 'PUT', body: JSON.stringify(input) })
}

export function setGroupStatus(id: string, active: boolean) {
  return activityApiRequest<AcademicGroup>(`/groups/${id}/status`, {
    method: 'PATCH', body: JSON.stringify({ active }),
  })
}

export function deleteGroup(id: string) {
  return activityApiRequest<void>(`/groups/${id}`, { method: 'DELETE' })
}
