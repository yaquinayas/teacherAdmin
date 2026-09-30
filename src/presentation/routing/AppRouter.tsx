import { useEffect, useState } from 'react'

import { AdminLayout, type NavigationItem } from '../layout/AdminLayout'
import { useAuth } from '../auth/useAuth'
import { LoginPage } from '../pages/LoginPage'
import { AccessDeniedPage } from '../pages/AccessDeniedPage'
import { SessionLoadingPage } from '../pages/SessionLoadingPage'
import { ModulePage } from '../pages/ModulePage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { AcademicConfigurationPage } from '../pages/academic/AcademicConfigurationPage'
import { CatalogConfigurationPage } from '../pages/catalog/CatalogConfigurationPage'
import { ActivitySuggestionsPage } from '../pages/review/ActivitySuggestionsPage'
import { ActivitySessionsPage } from '../pages/session/ActivitySessionsPage'
import { AdminManagementPage } from '../pages/admin/AdminManagementPage'
import { TelemetrySessionsPage } from '../pages/telemetry/TelemetrySessionsPage'
import { HealthDataPage } from '../pages/health/HealthDataPage'

const navigationItems: NavigationItem[] = [
  {
    path: '/configuracion-academica/tipos-periodo',
    matchPrefix: '/configuracion-academica/',
    label: 'Configuración académica',
    description: 'Tipos de periodo, periodos, cursos, grupos y contextos.',
  },
  {
    path: '/catalogo-pedagogico/modelos',
    matchPrefix: '/catalogo-pedagogico/',
    label: 'Catálogo pedagógico',
    description: 'Modelos, categorías, actividades, relaciones y disponibilidades.',
  },
  {
    path: '/seguridad/usuarios',
    matchPrefix: '/seguridad/',
    label: 'Seguridad',
    description: 'Gestión de usuarios, roles y permisos.',
  },
  {
    path: '/sugerencias',
    label: 'Sugerencias',
    description: 'Revisión de actividades sugeridas por docentes.',
  },
  {
    path: '/sesiones',
    label: 'Sesiones',
    description: 'Consulta del historial y detalle de sesiones.',
  },
  {
    path: '/telemetria',
    label: 'Telemetría',
    description: 'Consulta de sesiones recibidas por el servicio de telemetría.',
  },
  {
    path: '/wear',
    label: 'Wear / Salud',
    description: 'Consulta de frecuencia cardíaca y pasos de docentes.',
  },
]

function normalizePath(pathname: string) {
  if (pathname === '/') {
    return navigationItems[0].path
  }

  return pathname.replace(/\/$/, '')
}

export function AppRouter() {
  const { accessDenied, hasPermission, isAdmin, isLoadingSession, logout, session, user } = useAuth()
  const [currentPath, setCurrentPath] = useState(() => normalizePath(window.location.pathname))

  useEffect(() => {
    const handlePopState = () => setCurrentPath(normalizePath(window.location.pathname))

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = (path: string) => {
    if (path === currentPath) {
      return
    }

    window.history.pushState({}, '', path)
    setCurrentPath(path)
  }

  if (!session) {
    return <LoginPage />
  }

  if (isLoadingSession) {
    return <SessionLoadingPage />
  }

  if (!isAdmin || accessDenied) {
    return <AccessDeniedPage email={user?.email} onLogout={logout} />
  }

  const activeItem = navigationItems.find((item) => (
    item.path === currentPath || (item.matchPrefix && currentPath.startsWith(item.matchPrefix))
  ))
  const visibleNavigationItems = navigationItems.filter((item) => (
    item.matchPrefix !== '/seguridad/'
    || ['users.read', 'roles.read', 'permissions.read'].some(hasPermission)
  ))

  return (
    <AdminLayout
      currentPath={currentPath}
      navigationItems={visibleNavigationItems}
      onNavigate={navigate}
      userEmail={user?.email}
      onLogout={logout}
    >
      {currentPath.startsWith('/configuracion-academica/') ? (
        <AcademicConfigurationPage currentPath={currentPath} onNavigate={navigate} />
      ) : currentPath.startsWith('/catalogo-pedagogico/') ? (
        <CatalogConfigurationPage currentPath={currentPath} onNavigate={navigate} />
      ) : currentPath.startsWith('/seguridad/') ? (
        <AdminManagementPage currentPath={currentPath} onNavigate={navigate} />
      ) : currentPath === '/sugerencias' ? (
        <ActivitySuggestionsPage />
      ) : currentPath === '/sesiones' ? (
        <ActivitySessionsPage />
      ) : currentPath === '/telemetria' ? (
        <TelemetrySessionsPage />
      ) : currentPath === '/wear' ? (
        <HealthDataPage />
      ) : activeItem ? (
        <ModulePage title={activeItem.label} description={activeItem.description} />
      ) : (
        <NotFoundPage onNavigateHome={() => navigate(navigationItems[0].path)} />
      )}
    </AdminLayout>
  )
}
