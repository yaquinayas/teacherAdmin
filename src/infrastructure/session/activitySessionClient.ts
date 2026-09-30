import type { ActivitySession } from '../../domain/session/activitySession'
import { activityApiRequest } from '../http/activityApiClient'
export interface SessionFilters {teacherId:string;state:string;academicPeriodId:string;courseId:string;groupId:string;teachingContextId:string;startedFrom:string;startedTo:string;limit:number;offset:number}
function query(f:SessionFilters){const q=new URLSearchParams({limit:String(f.limit),offset:String(f.offset)});if(f.teacherId)q.set('teacher_id',f.teacherId);if(f.state)q.set('state',f.state);if(f.academicPeriodId)q.set('academic_period_id',f.academicPeriodId);if(f.courseId)q.set('course_id',f.courseId);if(f.groupId)q.set('group_id',f.groupId);if(f.teachingContextId.trim())q.set('teaching_context_id',f.teachingContextId.trim());if(f.startedFrom)q.set('started_from',f.startedFrom);if(f.startedTo)q.set('started_to',f.startedTo);return q}
export const listActivitySessions=(filters:SessionFilters)=>activityApiRequest<ActivitySession[]>(`/activity-sessions?${query(filters)}`)
export const getActivitySession=(id:string)=>activityApiRequest<ActivitySession>(`/activity-sessions/${id}`)
