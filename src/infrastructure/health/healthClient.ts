import { apiConfig } from '../http/apiConfig'

export async function checkAuthServiceHealth() {
  const response = await fetch(`${apiConfig.authBaseUrl}/health/ping`)
  const body = await response.text()

  if (!response.ok || body.trim() !== 'pong') {
    throw new Error('El servicio de identidad no está disponible.')
  }
}
