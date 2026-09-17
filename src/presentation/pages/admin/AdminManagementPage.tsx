import type { MouseEvent } from 'react'
import { useAuth } from '../../auth/useAuth'
import { PermissionsPage } from './PermissionsPage'
import { RolesPage } from './RolesPage'
import { UsersPage } from './UsersPage'

const sections = [
  { path: '/seguridad/usuarios', label: 'Usuarios', permission: 'users.read' },
  { path: '/seguridad/roles', label: 'Roles', permission: 'roles.read' },
  { path: '/seguridad/permisos', label: 'Permisos', permission: 'permissions.read' },
]

export function AdminManagementPage({ currentPath, onNavigate }: { currentPath: string; onNavigate: (path: string) => void }) {
  const { hasPermission } = useAuth()
  const visibleSections = sections.filter((section) => hasPermission(section.permission))
  const activePath = visibleSections.some((section) => section.path === currentPath)
    ? currentPath
    : visibleSections[0]?.path
  const go = (event: MouseEvent<HTMLAnchorElement>, path: string) => { event.preventDefault(); onNavigate(path) }

  if (!visibleSections.length) return <p className="alert error">No tiene permisos de lectura para administrar seguridad.</p>

  return <div>
    <nav className="section-navigation" aria-label="Administración de seguridad">
      {visibleSections.map((section) => <a key={section.path} href={section.path} className={activePath === section.path ? 'active' : ''} onClick={(event) => go(event, section.path)}>{section.label}</a>)}
    </nav>
    {activePath === sections[0].path && <UsersPage />}
    {activePath === sections[1].path && <RolesPage />}
    {activePath === sections[2].path && <PermissionsPage />}
  </div>
}
