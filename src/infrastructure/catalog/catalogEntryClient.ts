import type { CatalogEntry, CatalogEntryInput } from '../../domain/catalog/catalogEntry'
import { activityApiRequest } from '../http/activityApiClient'

export interface CatalogEntryFilters { activityId: string; modelId: string; categoryId: string; active: string; search: string; limit: number; offset: number }
function query(filters: CatalogEntryFilters) { const value = new URLSearchParams({ limit: String(filters.limit), offset: String(filters.offset) }); if (filters.activityId) value.set('activity_id', filters.activityId); if (filters.modelId) value.set('model_id', filters.modelId); if (filters.categoryId) value.set('category_id', filters.categoryId); if (filters.active) value.set('active', filters.active); if (filters.search.trim()) value.set('search', filters.search.trim()); return value }
export const listCatalogEntries = (filters: CatalogEntryFilters) => activityApiRequest<CatalogEntry[]>(`/activity-catalog-entries?${query(filters)}`)
export const getCatalogEntry = (id: string) => activityApiRequest<CatalogEntry>(`/activity-catalog-entries/${id}`)
export const createCatalogEntry = (input: CatalogEntryInput) => activityApiRequest<CatalogEntry>('/activity-catalog-entries', { method: 'POST', body: JSON.stringify(input) })
export const setCatalogEntryStatus = (id: string, active: boolean) => activityApiRequest<CatalogEntry>(`/activity-catalog-entries/${id}/status`, { method: 'PATCH', body: JSON.stringify({ active }) })
export const deleteCatalogEntry = (id: string) => activityApiRequest<void>(`/activity-catalog-entries/${id}`, { method: 'DELETE' })
