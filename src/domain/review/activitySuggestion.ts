export type SuggestionStatus = 'Pending' | 'Approved' | 'Rejected' | 'Cancelled'

export interface SuggestionReference { id?: string; code?: string; name?: string }
export interface ActivitySuggestion {
  id: string
  teacher_id: string
  teacher_email: string | null
  teaching_context_id: string
  model?: SuggestionReference
  category?: SuggestionReference
  model_id?: string
  category_id?: string
  proposed_name: string
  proposed_description: string | null
  status: SuggestionStatus
  review_comment: string | null
  reviewed_at: string | null
  reviewed_by: string | null
  created_activity_definition_id: string | null
  created_at: string
  updated_at: string
}

export interface ApproveSuggestionInput {
  status: 'Approved'; review_comment: string; code: string; name: string; description: string | null
}
export interface RejectSuggestionInput { status: 'Rejected'; review_comment: string }
