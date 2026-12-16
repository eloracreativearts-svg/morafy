import type { ActionResult } from '@/app/admin/actions'

/**
 * Message for a server action call that failed before the server could answer.
 * Offline → connection message. Otherwise the usual cause is that the website was
 * updated while this page was open, so the page must be refreshed.
 */
export function actionFailed(): ActionResult {
  if (typeof navigator !== 'undefined' && navigator.onLine === false)
    return { ok: false, message: 'You seem to be offline. Check your connection and try again.' }
  return { ok: false, message: 'The website was just updated. Please refresh this page and try again.' }
}
