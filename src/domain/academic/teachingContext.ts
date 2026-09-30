export interface TeachingContext {
  id: string
  teacher_id: string
  teacher_email: string | null
  academic_period_id: string
  group_id: string
  course_id?: string
  active: boolean
  created_at?: string
  updated_at?: string
}

export interface TeachingContextInput {
  teacher_id: string
  academic_period_id: string
  group_id: string
}
