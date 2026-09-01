const activityApiBaseUrl = import.meta.env.VITE_ACTIVITY_API_BASE_URL?.replace(/\/$/, '')
const authApiBaseUrl = import.meta.env.VITE_AUTH_API_BASE_URL?.replace(/\/$/, '')

if (!activityApiBaseUrl) {
  throw new Error('VITE_ACTIVITY_API_BASE_URL is required')
}

if (!authApiBaseUrl) {
  throw new Error('VITE_AUTH_API_BASE_URL is required')
}

export const apiConfig = {
  activityBaseUrl: activityApiBaseUrl,
  authBaseUrl: authApiBaseUrl,
} as const
