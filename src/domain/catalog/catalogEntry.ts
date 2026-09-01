import type { ActivityCategory } from './activityCategory'
import type { ActivityDefinition } from './activityDefinition'
import type { PedagogicalModel } from './pedagogicalModel'

export interface CatalogEntry {
  id: string; activity_id: string; model_id: string; category_id: string; active: boolean
  activity?: ActivityDefinition; model?: PedagogicalModel; category?: ActivityCategory
}
export interface CatalogEntryInput { activity_id: string; model_id: string; category_id: string }
