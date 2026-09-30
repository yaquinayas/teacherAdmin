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

export interface TelemetryEvent {
  id: string
  telemetry_session_id: string
  occurred_at: string
  event_type: string
  application_name: string | null
  url: string | null
  domain: string | null
  metadata_json: unknown
  created_at: string
}

export interface TelemetryTimelinePage {
  session_id: string
  items: TelemetryEvent[]
  page: number
  page_size: number
  total: number
}
