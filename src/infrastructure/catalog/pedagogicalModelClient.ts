import type { PedagogicalModel, PedagogicalModelInput } from '../../domain/catalog/pedagogicalModel'
import { activityApiRequest, buildListQuery } from '../http/activityApiClient'
import type { AcademicListFilters } from '../academic/academicPeriodTypeClient'

export const listPedagogicalModels = (filters: AcademicListFilters) => activityApiRequest<PedagogicalModel[]>(`/pedagogical-models?${buildListQuery(filters)}`)
export const getPedagogicalModel = (id: string) => activityApiRequest<PedagogicalModel>(`/pedagogical-models/${id}`)
export const createPedagogicalModel = (input: PedagogicalModelInput) => activityApiRequest<PedagogicalModel>('/pedagogical-models', { method: 'POST', body: JSON.stringify(input) })
export const updatePedagogicalModel = (id: string, input: PedagogicalModelInput) => activityApiRequest<PedagogicalModel>(`/pedagogical-models/${id}`, { method: 'PUT', body: JSON.stringify(input) })
export const setPedagogicalModelStatus = (id: string, active: boolean) => activityApiRequest<PedagogicalModel>(`/pedagogical-models/${id}/status`, { method: 'PATCH', body: JSON.stringify({ active }) })
export const deletePedagogicalModel = (id: string) => activityApiRequest<void>(`/pedagogical-models/${id}`, { method: 'DELETE' })
