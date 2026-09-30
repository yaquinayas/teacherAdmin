export type TelemetrySessionStatus = 'ACTIVE' | 'COMPLETED' | 'CRASHED'

export interface TelemetrySession {
  id: string
  teacher_id: string
  teacher_email: string | null
  telemetry_definition_id: string
  status: TelemetrySessionStatus
  source: string
  started_at: string
  ended_at: string | null
  total_duration_seconds: number | null
  context_json: unknown
  version: number
  created_at: string
  updated_at: string
}

export interface TelemetrySessionPage {
  items: TelemetrySession[]
  page: number
  page_size: number
  total: number
}
