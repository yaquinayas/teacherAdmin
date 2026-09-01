import { ensureFreshSession } from '../auth/refreshSession'
import { notifyAccessDenied } from './authorizationEvents'

function handleAuthorization(response: Response) {
  if (response.status === 403) {
    notifyAccessDenied()
  }

  return response
}

export async function authenticatedFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  const session = await ensureFreshSession()
  const headers = new Headers(init.headers)

  if (session) {
    headers.set('Authorization', `Bearer ${session.accessToken}`)
  }

  const response = await fetch(input, { ...init, headers })
  if (response.status !== 401 || !session) {
    return handleAuthorization(response)
  }

  const renewedSession = await ensureFreshSession(true)
  if (!renewedSession) {
    return response
  }

  headers.set('Authorization', `Bearer ${renewedSession.accessToken}`)
  return handleAuthorization(await fetch(input, { ...init, headers }))
}
