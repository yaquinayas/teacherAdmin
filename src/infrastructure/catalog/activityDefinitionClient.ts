import type { ActivityDefinition, CreateActivityDefinitionInput, UpdateActivityDefinitionInput } from '../../domain/catalog/activityDefinition'
import { activityApiRequest, buildListQuery } from '../http/activityApiClient'
import type { AcademicListFilters } from '../academic/academicPeriodTypeClient'

export const listActivityDefinitions = (filters: AcademicListFilters) => activityApiRequest<ActivityDefinition[]>(`/activity-definitions?${buildListQuery(filters)}`)
export const getActivityDefinition = (id: string) => activityApiRequest<ActivityDefinition>(`/activity-definitions/${id}`)
export const createActivityDefinition = (input: CreateActivityDefinitionInput) => activityApiRequest<ActivityDefinition>('/activity-definitions', { method: 'POST', body: JSON.stringify(input) })
export const updateActivityDefinition = (id: string, input: UpdateActivityDefinitionInput) => activityApiRequest<ActivityDefinition>(`/activity-definitions/${id}`, { method: 'PUT', body: JSON.stringify(input) })
export const setActivityDefinitionStatus = (id: string, active: boolean) => activityApiRequest<ActivityDefinition>(`/activity-definitions/${id}/status`, { method: 'PATCH', body: JSON.stringify({ active }) })
export const deleteActivityDefinition = (id: string) => activityApiRequest<void>(`/activity-definitions/${id}`, { method: 'DELETE' })
