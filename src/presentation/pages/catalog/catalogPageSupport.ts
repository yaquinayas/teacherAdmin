import { HttpError } from '../../../infrastructure/http/httpError'

export const PAGE_LIMIT = 20
export const requestMessage = (error: unknown, conflict: string) => error instanceof HttpError && error.status === 409
  ? conflict : error instanceof Error ? error.message : 'No fue posible completar la operación.'
