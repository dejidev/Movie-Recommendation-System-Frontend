import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { useAuth } from '../../auth/useAuth'
import { getErrorMessage } from '../../lib/errors'
import { GOOGLE_CLIENT_ID, loadGoogleIdentity } from '../../lib/google'
import type { User } from '../../types/api'
import { Skeleton, Spinner } from '../ui'

type GoogleButtonProps = {
  /** Called after the backend accepts the Google sign-in. */
  onSuccess?: (result: { user: User; created: boolean }) => void
  text?: 'signin_with' | 'signup_with' | 'continue_with'
}

/** Google's own "Sign in with Google" button (required by Google's branding rules), wired to POST /auth/google. */
export function GoogleButton({ onSuccess, text = 'continue_with' }: GoogleButtonProps) {
  const host = useRef<HTMLDivElement>(null)
  const { loginWithGoogle } = useAuth()
  const [state, setState] = useState<'loading' | 'ready' | 'busy' | 'unavailable'>(GOOGLE_CLIENT_ID ? 'loading' : 'unavailable')
  // Set when the button is clicked, until Google calls back (or the hint times out).
  const [waiting, setWaiting] = useState(false)
  const waitTimer = useRef<number | undefined>(undefined)

  // Keep the latest callbacks without re-rendering Google's button.
  const handlers = useRef({ loginWithGoogle, onSuccess })
  useEffect(() => {
    handlers.current = { loginWithGoogle, onSuccess }
  })

  useEffect(() => {
    const clientId = GOOGLE_CLIENT_ID
    if (!clientId) return
    let alive = true
    loadGoogleIdentity()
      .then((google) => {
        if (!alive || !host.current) return
        google.initialize({
          client_id: clientId,
          // Google's standard popup. (FedCM mode was dropped: Chrome silently ignores clicks during its
          // cool-down after a dismissed or failed attempt, which looks like a dead button.)
          ux_mode: 'popup',
          callback: async ({ credential }) => {
            window.clearTimeout(waitTimer.current)
            setWaiting(false)
            setState('busy')
            try {
              const result = await handlers.current.loginWithGoogle(credential)
              handlers.current.onSuccess?.(result)
            } catch (error) {
              toast.error(getErrorMessage(error, 'Google sign-in didn’t work. Please try again.'))
            } finally {
              if (alive) setState('ready')
            }
          },
        })
        const width = Math.min(400, Math.max(200, Math.round(host.current.offsetWidth)))
        google.renderButton(host.current, {
          theme: 'filled_black',
          size: 'large',
          shape: 'pill',
          text,
          width,
          logo_alignment: 'center',
          click_listener: () => {
            setWaiting(true)
            window.clearTimeout(waitTimer.current)
            waitTimer.current = window.setTimeout(() => setWaiting(false), 20_000)
          },
        })
        setState('ready')
      })
      .catch(() => alive && setState('unavailable'))
    return () => {
      alive = false
      window.clearTimeout(waitTimer.current)
    }
  }, [text])

  if (state === 'unavailable') {
    return <p className="rounded-full border border-line px-4 py-3 text-center text-xs text-subtle">Google sign-in is unavailable right now.</p>
  }

  return (
    <div className="relative min-h-11">
      {state === 'loading' && <Skeleton className="absolute inset-0 h-11 rounded-full" />}
      <div ref={host} className="flex w-full justify-center [color-scheme:light]" aria-busy={state === 'busy'} />
      {waiting && state === 'ready' && (
        <p role="status" className="mt-2.5 text-center text-xs text-muted">
          Finish signing in in the Google window. Nothing opened? Allow pop-ups for this site and try again.
        </p>
      )}
      {state === 'busy' && (
        <div className="absolute inset-0 grid place-items-center rounded-full bg-bg/70 backdrop-blur-sm">
          <Spinner label="Signing in with Google" />
        </div>
      )}
    </div>
  )
}
