export type HealthDataType = 'HEART_RATE' | 'STEPS'
export type HealthTimeBasis = 'OCCURRED' | 'RECORDED'
export type HealthQuality = 'ALL' | 'FLAGGED' | 'UNFLAGGED'

export interface HealthDataItem {
  id: string
  teacher_id?: string
  teacher_email?: string | null
  recorded_at: string
  quality_flags: string[]
  record: Record<string, unknown>
}

export interface HealthDataResult {
  teacher_id?: string
  teacher_email?: string | null
  data_type: HealthDataType
  items: HealthDataItem[]
  limit: number
  offset: number
}
