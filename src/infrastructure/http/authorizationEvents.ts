const ACCESS_DENIED_EVENT = 'activity-tracking-admin:access-denied'

export function notifyAccessDenied() {
  window.dispatchEvent(new Event(ACCESS_DENIED_EVENT))
}

export function subscribeToAccessDenied(listener: () => void) {
  window.addEventListener(ACCESS_DENIED_EVENT, listener)
  return () => window.removeEventListener(ACCESS_DENIED_EVENT, listener)
}
