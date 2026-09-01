export interface Course {
  id: string
  code: string
  name: string
  active: boolean
  created_at?: string
  updated_at?: string
}

export interface CourseInput {
  code: string
  name: string
}
