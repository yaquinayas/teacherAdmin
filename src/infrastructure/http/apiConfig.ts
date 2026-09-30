declare global {
  interface Window {
    __APP_CONFIG__?: {
      VITE_ACTIVITY_API_BASE_URL?: string
      VITE_AUTH_API_BASE_URL?: string
      VITE_TELEMETRY_API_BASE_URL?: string
      VITE_WEAR_API_BASE_URL?: string
      VITE_ADMIN_PERMISSION_IDS?: string
    }
  }
}

const config = import.meta.env.DEV ? import.meta.env : window.__APP_CONFIG__
const activityApiBaseUrl = config?.VITE_ACTIVITY_API_BASE_URL?.replace(/\/$/, '')
const authApiBaseUrl = config?.VITE_AUTH_API_BASE_URL?.replace(/\/$/, '')
const telemetryApiBaseUrl = config?.VITE_TELEMETRY_API_BASE_URL?.replace(/\/$/, '')
const wearApiBaseUrl = config?.VITE_WEAR_API_BASE_URL?.replace(/\/$/, '')
const adminPermissionIds = (config?.VITE_ADMIN_PERMISSION_IDS ?? '')
  .split(',')
  .map((permissionId: string) => permissionId.trim())
  .filter(Boolean)

if (!activityApiBaseUrl) {
  throw new Error('VITE_ACTIVITY_API_BASE_URL is required')
}

if (!authApiBaseUrl) {
  throw new Error('VITE_AUTH_API_BASE_URL is required')
}

if (!telemetryApiBaseUrl) {
  throw new Error('VITE_TELEMETRY_API_BASE_URL is required')
}

if (!wearApiBaseUrl) {
  throw new Error('VITE_WEAR_API_BASE_URL is required')
}

export const apiConfig = {
  activityBaseUrl: activityApiBaseUrl,
  authBaseUrl: authApiBaseUrl,
  telemetryBaseUrl: telemetryApiBaseUrl,
  wearBaseUrl: wearApiBaseUrl,
  adminPermissionIds,
} as const
