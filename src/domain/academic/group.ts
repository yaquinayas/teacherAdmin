export interface AcademicGroup {
  id: string
  course_id: string
  code: string
  name: string
  active: boolean
  created_at?: string
  updated_at?: string
}

export interface CreateGroupInput {
  course_id: string
  code: string
  name: string
}

export type UpdateGroupInput = Omit<CreateGroupInput, 'course_id'>
