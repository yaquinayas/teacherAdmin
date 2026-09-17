import type {
  AuthAdminUser, AuthAdminUserDetail, AuthAdminUserListResult, AuthPage,
  AuthPermissionSummary, AuthRoleDetail, AuthRoleSummary, CreateAdminUserInput, NameInput,
} from '../../domain/auth/userManagement'
import { authenticatedFetch } from '../http/authenticatedFetch'
import { apiConfig } from '../http/apiConfig'
import { HttpError } from '../http/httpError'

async function readErrorMessage(response: Response) {
  const contentType = response.headers.get('content-type') ?? ''

  if (contentType.includes('application/json')) {
    const body: unknown = await response.json().catch(() => null)
    if (body && typeof body === 'object') {
      const record = body as Record<string, unknown>
      if (typeof record.message === 'string') return record.message
      if (typeof record.error === 'string') return record.error
      if (typeof record.detail === 'string') return record.detail
    }
  }

  return await response.text().catch(() => '') || 'No fue posible completar la solicitud.'
}

async function authApiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  if (init.body) headers.set('Content-Type', 'application/json')

  const response = await authenticatedFetch(`${apiConfig.authBaseUrl}${path}`, {
    ...init,
    headers,
  })

  if (!response.ok) {
    throw new HttpError(response.status, await readErrorMessage(response))
  }

  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

function toQueryString(filters: Record<string, string | number | undefined>) {
  const params = new URLSearchParams()

  Object.entries(filters).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') {
      return
    }

    params.set(key, String(value))
  })

  const query = params.toString()
  return query ? `?${query}` : ''
}

function normalizeUserList(payload: unknown): AuthAdminUserListResult {
  if (Array.isArray(payload)) {
    return {
      items: payload as AuthAdminUser[],
      total: payload.length,
      page: 1,
      page_size: payload.length,
      total_pages: 1,
    }
  }

  if (!payload || typeof payload !== 'object') {
    return { items: [], total: 0, page: 1, page_size: 20, total_pages: 1 }
  }

  const record = payload as Record<string, unknown>
  const items = Array.isArray(record.items)
    ? (record.items as AuthAdminUser[])
    : Array.isArray(record.users)
      ? (record.users as AuthAdminUser[])
      : Array.isArray(record.data)
        ? (record.data as AuthAdminUser[])
        : []

  const total = typeof record.total === 'number'
    ? record.total
    : typeof record.count === 'number'
      ? record.count
      : items.length

  const page = typeof record.page === 'number' ? record.page : 1
  const pageSize = typeof record.page_size === 'number'
    ? record.page_size
    : typeof record.limit === 'number'
      ? record.limit
      : 20

  const totalPages = typeof record.total_pages === 'number'
    ? record.total_pages
    : total > 0 && pageSize > 0
      ? Math.max(1, Math.ceil(total / pageSize))
      : 1

  return { items, total, page, page_size: pageSize, total_pages: totalPages }
}

export interface AdminListFilters {
  page?: number; page_size?: number; search?: string; sort?: string; order?: string
}

export async function listAdminUsers(filters: AdminListFilters = {}): Promise<AuthAdminUserListResult> {
  const query = toQueryString({
    page: filters.page ?? 1,
    page_size: filters.page_size ?? 20,
    search: filters.search?.trim(),
    sort: filters.sort,
    order: filters.order,
  })

  const payload = await authApiRequest<unknown>(`/auth/api/admin/users${query}`)
  return normalizeUserList(payload)
}

export const getAdminUser = (userId: string) => authApiRequest<AuthAdminUserDetail>(`/auth/api/admin/users/${userId}`)

export async function createAdminUser(input: CreateAdminUserInput): Promise<AuthAdminUser> {
  return authApiRequest<AuthAdminUser>('/auth/api/admin/users', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export async function deleteAdminUser(userId: string): Promise<void> {
  await authApiRequest<void>(`/auth/api/admin/users/${userId}`, {
    method: 'DELETE',
  })
}

export const assignRoleToUser = (userId: string, roleId: string) => authApiRequest<void>(`/auth/api/admin/users/${userId}/roles/${roleId}`, { method: 'PUT' })
export const removeRoleFromUser = (userId: string, roleId: string) => authApiRequest<void>(`/auth/api/admin/users/${userId}/roles/${roleId}`, { method: 'DELETE' })

function listQuery(filters: AdminListFilters, defaultSort: string) {
  return toQueryString({ page: filters.page ?? 1, page_size: filters.page_size ?? 20, search: filters.search?.trim(), sort: filters.sort ?? defaultSort, order: filters.order ?? 'asc' })
}

export const listAdminRoles = (filters: AdminListFilters = {}) => authApiRequest<AuthPage<AuthRoleSummary>>(`/auth/api/admin/roles${listQuery(filters, 'name')}`)
export const getAdminRole = (roleId: string) => authApiRequest<AuthRoleDetail>(`/auth/api/admin/roles/${roleId}`)
export const createAdminRole = (input: NameInput) => authApiRequest<AuthRoleDetail>('/auth/api/admin/roles', { method: 'POST', body: JSON.stringify(input) })
export const updateAdminRole = (roleId: string, input: NameInput) => authApiRequest<AuthRoleDetail>(`/auth/api/admin/roles/${roleId}`, { method: 'PATCH', body: JSON.stringify(input) })
export const deleteAdminRole = (roleId: string) => authApiRequest<void>(`/auth/api/admin/roles/${roleId}`, { method: 'DELETE' })
export const assignPermissionToRole = (roleId: string, permissionId: string) => authApiRequest<void>(`/auth/api/admin/roles/${roleId}/permissions/${permissionId}`, { method: 'PUT' })
export const removePermissionFromRole = (roleId: string, permissionId: string) => authApiRequest<void>(`/auth/api/admin/roles/${roleId}/permissions/${permissionId}`, { method: 'DELETE' })

export const listAdminPermissions = (filters: AdminListFilters = {}) => authApiRequest<AuthPage<AuthPermissionSummary>>(`/auth/api/admin/permissions${listQuery(filters, 'name')}`)
export const getAdminPermission = (permissionId: string) => authApiRequest<AuthPermissionSummary>(`/auth/api/admin/permissions/${permissionId}`)
export const createAdminPermission = (input: NameInput) => authApiRequest<AuthPermissionSummary>('/auth/api/admin/permissions', { method: 'POST', body: JSON.stringify(input) })
export const updateAdminPermission = (permissionId: string, input: NameInput) => authApiRequest<AuthPermissionSummary>(`/auth/api/admin/permissions/${permissionId}`, { method: 'PATCH', body: JSON.stringify(input) })
export const deleteAdminPermission = (permissionId: string) => authApiRequest<void>(`/auth/api/admin/permissions/${permissionId}`, { method: 'DELETE' })
