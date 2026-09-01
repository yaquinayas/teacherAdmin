export interface AcademicPeriodType {
  id: string
  code: string
  name: string
  active: boolean
  created_at?: string
  updated_at?: string
}

export interface AcademicPeriodTypeInput {
  code: string
  name: string
}
