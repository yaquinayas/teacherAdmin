import { useEffect, useState } from 'react'

import { checkAuthServiceHealth } from '../../infrastructure/health/healthClient'

type HealthState = 'loading' | 'available' | 'unavailable'

export function HealthStatus() {
  const [state, setState] = useState<HealthState>('loading')

  useEffect(() => {
    let isCurrent = true

    checkAuthServiceHealth()
      .then(() => {
        if (isCurrent) setState('available')
      })
      .catch(() => {
        if (isCurrent) setState('unavailable')
      })

    return () => {
      isCurrent = false
    }
  }, [])

  const label = {
    loading: 'Verificando servicio…',
    available: 'Servicio disponible',
    unavailable: 'Servicio no disponible',
  }[state]

  return (
    <div className={`health-status ${state}`} role="status">
      <span aria-hidden="true" />
      {label}
    </div>
  )
}
