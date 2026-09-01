import type { ActivitySuggestion, ApproveSuggestionInput, RejectSuggestionInput } from '../../domain/review/activitySuggestion'
import { activityApiRequest } from '../http/activityApiClient'
export interface SuggestionFilters { status:string;teacherId:string;createdFrom:string;createdTo:string;limit:number;offset:number }
function query(f:SuggestionFilters){const q=new URLSearchParams({limit:String(f.limit),offset:String(f.offset)});if(f.status)q.set('status',f.status);if(f.teacherId.trim())q.set('teacher_id',f.teacherId.trim());if(f.createdFrom)q.set('created_from',f.createdFrom);if(f.createdTo)q.set('created_to',f.createdTo);return q}
export const listActivitySuggestions=(filters:SuggestionFilters)=>activityApiRequest<ActivitySuggestion[]>(`/activity-suggestions?${query(filters)}`)
export const getActivitySuggestion=(id:string)=>activityApiRequest<ActivitySuggestion>(`/activity-suggestions/${id}`)
export const reviewActivitySuggestion=(id:string,input:ApproveSuggestionInput|RejectSuggestionInput)=>activityApiRequest<ActivitySuggestion>(`/activity-suggestions/${id}/review`,{method:'PATCH',body:JSON.stringify(input)})
