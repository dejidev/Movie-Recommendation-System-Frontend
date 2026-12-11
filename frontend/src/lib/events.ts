/** Fired when the API says an action needs a verified email; the verify banner listens. */
export const VERIFY_NUDGE = 'mc:verify-nudge'

export function nudgeVerifyBanner() {
  window.dispatchEvent(new Event(VERIFY_NUDGE))
}
