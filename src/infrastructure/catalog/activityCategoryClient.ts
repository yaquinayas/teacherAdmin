import type { ActivityCategory, CreateActivityCategoryInput, UpdateActivityCategoryInput } from '../../domain/catalog/activityCategory'
import { activityApiRequest, buildListQuery } from '../http/activityApiClient'
import type { AcademicListFilters } from '../academic/academicPeriodTypeClient'

export function listActivityCategories(modelId: string, filters: AcademicListFilters) { const query = new URLSearchParams(buildListQuery(filters)); query.set('model_id', modelId); return activityApiRequest<ActivityCategory[]>(`/activity-categories?${query}`) }
export const getActivityCategory = (id: string) => activityApiRequest<ActivityCategory>(`/activity-categories/${id}`)
export const createActivityCategory = (input: CreateActivityCategoryInput) => activityApiRequest<ActivityCategory>('/activity-categories', { method: 'POST', body: JSON.stringify(input) })
export const updateActivityCategory = (id: string, input: UpdateActivityCategoryInput) => activityApiRequest<ActivityCategory>(`/activity-categories/${id}`, { method: 'PUT', body: JSON.stringify(input) })
export const setActivityCategoryStatus = (id: string, active: boolean) => activityApiRequest<ActivityCategory>(`/activity-categories/${id}/status`, { method: 'PATCH', body: JSON.stringify({ active }) })
export const deleteActivityCategory = (id: string) => activityApiRequest<void>(`/activity-categories/${id}`, { method: 'DELETE' })
