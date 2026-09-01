export interface ActivityCategory { id: string; model_id: string; code: string; name: string; sort_order: number; active: boolean }
export interface CreateActivityCategoryInput { model_id: string; code: string; name: string; sort_order: number }
export type UpdateActivityCategoryInput = Omit<CreateActivityCategoryInput, 'model_id'>
