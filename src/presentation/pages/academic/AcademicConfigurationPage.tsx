import type { MouseEvent } from 'react'

import { AcademicPeriodsPage } from './AcademicPeriodsPage'
import { AcademicPeriodTypesPage } from './AcademicPeriodTypesPage'

interface AcademicConfigurationPageProps {
  currentPath: string
  onNavigate: (path: string) => void
}

const sections = [
  { path: '/configuracion-academica/tipos-periodo', label: 'Tipos de periodo' },
  { path: '/configuracion-academica/periodos', label: 'Periodos académicos' },
]

export function AcademicConfigurationPage({ currentPath, onNavigate }: AcademicConfigurationPageProps) {
  const handleNavigation = (event: MouseEvent<HTMLAnchorElement>, path: string) => {
    event.preventDefault()
    onNavigate(path)
  }

  return (
    <div>
      <nav className="section-navigation" aria-label="Configuración académica">
        {sections.map((section) => (
          <a
            key={section.path}
            href={section.path}
            className={currentPath === section.path ? 'active' : ''}
            aria-current={currentPath === section.path ? 'page' : undefined}
            onClick={(event) => handleNavigation(event, section.path)}
          >
            {section.label}
          </a>
        ))}
      </nav>
      {currentPath === sections[1].path ? <AcademicPeriodsPage /> : <AcademicPeriodTypesPage />}
    </div>
  )
}
