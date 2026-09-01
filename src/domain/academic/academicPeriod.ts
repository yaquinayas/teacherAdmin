export interface AcademicPeriod {
  id: string
  code: string
  label: string
  academic_period_type_id: string
  start_date: string
  end_date: string
  active: boolean
  created_at?: string
  updated_at?: string
}

export interface AcademicPeriodInput {
  code: string
  label: string
  academic_period_type_id: string
  start_date: string
  end_date: string
}
