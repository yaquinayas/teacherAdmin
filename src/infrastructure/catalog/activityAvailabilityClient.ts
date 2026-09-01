import type { ActivityAvailability, ActivityAvailabilityInput } from '../../domain/catalog/activityAvailability'
import { activityApiRequest } from '../http/activityApiClient'

export interface AvailabilityFilters { activityId: string; academicPeriodId: string; courseId: string; groupId: string; active: string; limit: number; offset: number }
function query(filters: AvailabilityFilters) { const value = new URLSearchParams({ limit: String(filters.limit), offset: String(filters.offset) }); if (filters.activityId) value.set('activity_id', filters.activityId); if (filters.academicPeriodId) value.set('academic_period_id', filters.academicPeriodId); if (filters.courseId) value.set('course_id', filters.courseId); if (filters.groupId) value.set('group_id', filters.groupId); if (filters.active) value.set('active', filters.active); return value }
export const listActivityAvailabilities = (filters: AvailabilityFilters) => activityApiRequest<ActivityAvailability[]>(`/activity-availabilities?${query(filters)}`)
export const getActivityAvailability = (id: string) => activityApiRequest<ActivityAvailability>(`/activity-availabilities/${id}`)
export const createActivityAvailability = (input: ActivityAvailabilityInput) => activityApiRequest<ActivityAvailability>('/activity-availabilities', { method: 'POST', body: JSON.stringify(input) })
export const setActivityAvailabilityStatus = (id: string, active: boolean) => activityApiRequest<ActivityAvailability>(`/activity-availabilities/${id}/status`, { method: 'PATCH', body: JSON.stringify({ active }) })
export const deleteActivityAvailability = (id: string) => activityApiRequest<void>(`/activity-availabilities/${id}`, { method: 'DELETE' })
