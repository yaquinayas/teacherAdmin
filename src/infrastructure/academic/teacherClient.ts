import type { Teacher } from '../../domain/academic/teacher'
import { activityApiRequest } from '../http/activityApiClient'

export function listTeachers() {
  return activityApiRequest<Teacher[]>('/teachers')
}
