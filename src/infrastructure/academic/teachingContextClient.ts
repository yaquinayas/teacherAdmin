import type {
  TeachingContext,
  TeachingContextInput,
} from '../../domain/academic/teachingContext'
import { activityApiRequest } from '../http/activityApiClient'

export interface TeachingContextFilters {
  teacherId: string
  academicPeriodId: string
  courseId: string
  groupId: string
  active: string
  limit: number
  offset: number
}

function buildQuery(filters: TeachingContextFilters) {
  const query = new URLSearchParams({ limit: String(filters.limit), offset: String(filters.offset) })
  if (filters.teacherId.trim()) query.set('teacher_id', filters.teacherId.trim())
  if (filters.academicPeriodId) query.set('academic_period_id', filters.academicPeriodId)
  if (filters.courseId) query.set('course_id', filters.courseId)
  if (filters.groupId) query.set('group_id', filters.groupId)
  if (filters.active) query.set('active', filters.active)
  return query.toString()
}

export function listTeachingContexts(filters: TeachingContextFilters) {
  return activityApiRequest<TeachingContext[]>(`/teaching-contexts?${buildQuery(filters)}`)
}

export function getTeachingContext(id: string) {
  return activityApiRequest<TeachingContext>(`/teaching-contexts/${id}`)
}

export function createTeachingContext(input: TeachingContextInput) {
  return activityApiRequest<TeachingContext>('/teaching-contexts', {
    method: 'POST', body: JSON.stringify(input),
  })
}

export function setTeachingContextStatus(id: string, active: boolean) {
  return activityApiRequest<TeachingContext>(`/teaching-contexts/${id}/status`, {
    method: 'PATCH', body: JSON.stringify({ active }),
  })
}

export function deleteTeachingContext(id: string) {
  return activityApiRequest<void>(`/teaching-contexts/${id}`, { method: 'DELETE' })
}
