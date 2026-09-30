/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ACTIVITY_API_BASE_URL: string
  readonly VITE_AUTH_API_BASE_URL: string
  readonly VITE_TELEMETRY_API_BASE_URL: string
  readonly VITE_WEAR_API_BASE_URL: string
  readonly VITE_ADMIN_PERMISSION_IDS: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
