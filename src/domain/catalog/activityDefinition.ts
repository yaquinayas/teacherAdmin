export interface ActivityDefinition { id: string; code: string; name: string; description: string | null; category_id: string; active: boolean }
export interface CreateActivityDefinitionInput { code: string; name: string; description: string | null; category_id: string }
export type UpdateActivityDefinitionInput = Omit<CreateActivityDefinitionInput, 'category_id'>
