export interface AuthAdminUser {
  id: string
  email: string
  created_at: string
  roles: AuthRole[]
}

export interface AuthRole { id: string; name: string }
export interface AuthPermission { id: string; name: string }
export interface AuthRoleSummary extends AuthRole { user_count: number }
export interface AuthPermissionSummary extends AuthPermission { role_count: number }
export interface AuthRoleDetail extends AuthRole { permissions: AuthPermission[]; user_count: number }
export interface AuthAdminUserDetail extends AuthAdminUser { effective_permissions: AuthPermission[] }

export interface AuthPage<T> {
  items: T[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

export type AuthAdminUserListResult = AuthPage<AuthAdminUser>

export interface CreateAdminUserInput {
  email: string
  password: string
}

export interface NameInput { name: string }
