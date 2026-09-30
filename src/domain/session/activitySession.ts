export type SessionState = 'Started' | 'Paused' | 'Completed' | 'Cancelled'
export type CaptureMode = 'LIVE' | 'RETROSPECTIVE'
export interface SessionReference { id?: string; code?: string; name?: string; label?: string }
export interface SessionSegment {
  id: string; activity_definition_id: string; activity_name: string; started_at: string
  ended_at: string | null; notes: string | null
}
export interface SessionEvent {
  id?: string; device_id: string; sequence_number: number; event_type: string; occurred_at: string; payload: unknown
}
export interface ActivitySession {
  id: string; teaching_context_id: string; teacher_id: string; teacher_email: string | null; state: SessionState; capture_mode: CaptureMode
  started_at: string; ended_at: string | null; total_duration_seconds: number | null; segment_count: number
  period?: SessionReference; course?: SessionReference; group?: SessionReference
  version?: number; created_at?: string; updated_at?: string
  segments?: SessionSegment[]; events?: SessionEvent[]
}
