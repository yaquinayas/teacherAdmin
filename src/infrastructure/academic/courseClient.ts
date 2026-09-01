import type { Course, CourseInput } from '../../domain/academic/course'
import { activityApiRequest, buildListQuery } from '../http/activityApiClient'
import type { AcademicListFilters } from './academicPeriodTypeClient'

export function listCourses(filters: AcademicListFilters) {
  return activityApiRequest<Course[]>(`/courses?${buildListQuery(filters)}`)
}

export function getCourse(id: string) {
  return activityApiRequest<Course>(`/courses/${id}`)
}

export function createCourse(input: CourseInput) {
  return activityApiRequest<Course>('/courses', { method: 'POST', body: JSON.stringify(input) })
}

export function updateCourse(id: string, input: CourseInput) {
  return activityApiRequest<Course>(`/courses/${id}`, { method: 'PUT', body: JSON.stringify(input) })
}

export function setCourseStatus(id: string, active: boolean) {
  return activityApiRequest<Course>(`/courses/${id}/status`, {
    method: 'PATCH', body: JSON.stringify({ active }),
  })
}

export function deleteCourse(id: string) {
  return activityApiRequest<void>(`/courses/${id}`, { method: 'DELETE' })
}
