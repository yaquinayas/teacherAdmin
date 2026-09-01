import type { MouseEvent, ReactNode } from 'react'

export interface NavigationItem {
  path: string
  label: string
  description: string
}

interface AdminLayoutProps {
  children: ReactNode
  currentPath: string
  navigationItems: NavigationItem[]
  onNavigate: (path: string) => void
}

export function AdminLayout({
  children,
  currentPath,
  navigationItems,
  onNavigate,
}: AdminLayoutProps) {
  const handleNavigation = (event: MouseEvent<HTMLAnchorElement>, path: string) => {
    event.preventDefault()
    onNavigate(path)
  }

  return (
    <div className="admin-layout">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">AT</span>
          <div>
            <strong>Panel administrativo</strong>
            <span>Activity Tracking</span>
          </div>
        </div>

        <nav aria-label="Navegación principal">
          <ul className="navigation-list">
            {navigationItems.map((item) => (
              <li key={item.path}>
                <a
                  href={item.path}
                  className={currentPath === item.path ? 'navigation-link active' : 'navigation-link'}
                  aria-current={currentPath === item.path ? 'page' : undefined}
                  onClick={(event) => handleNavigation(event, item.path)}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <main className="main-content">{children}</main>
    </div>
  )
}
