export interface ActivityAvailability { id: string; activity_id: string; academic_period_id: string; group_id: string; course_id?: string; active: boolean }
export interface ActivityAvailabilityInput { activity_id: string; academic_period_id: string; group_id: string }
