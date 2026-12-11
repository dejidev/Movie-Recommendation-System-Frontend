import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useAnimationControls } from 'motion/react'
import { MailWarning, X } from 'lucide-react'
import { toast } from 'sonner'
import { authApi } from '../../api/auth'
import { useAuth } from '../../auth/useAuth'
import { getErrorMessage } from '../../lib/errors'
import { VERIFY_NUDGE } from '../../lib/events'
import { ease } from '../../theme/motion'
import { Button } from '../ui'

const DISMISS_KEY = 'mc-verify-dismissed'

// These pages already explain verification in their own content.
const QUIET_PATHS = ['/register', '/verify-email', '/account', '/login']

function readDismissed() {
  try {
    return sessionStorage.getItem(DISMISS_KEY) === '1'
  } catch {
    return false
  }
}

/**
 * Floating "please verify your email" bar for unverified users. Comes back (with a shake)
 * whenever an action fails because the email isn't verified.
 */
export function VerifyBanner() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const [dismissed, setDismissed] = useState(readDismissed)
  const [sending, setSending] = useState(false)
  const controls = useAnimationControls()

  useEffect(() => {
    const nudge = () => {
      setDismissed(false)
      void controls.start({ x: [0, -10, 10, -6, 6, 0], transition: { duration: 0.5 } })
    }
    window.addEventListener(VERIFY_NUDGE, nudge)
    return () => window.removeEventListener(VERIFY_NUDGE, nudge)
  }, [controls])

  const quiet = QUIET_PATHS.some((p) => pathname.startsWith(p))
  const show = !!user && !user.isEmailVerified && !dismissed && !quiet

  async function resend() {
    setSending(true)
    try {
      const { message } = await authApi.resendVerification()
      toast.success(message || 'Verification email sent. Check your inbox.')
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSending(false)
    }
  }

  function dismiss() {
    setDismissed(true)
    try {
      sessionStorage.setItem(DISMISS_KEY, '1')
    } catch {
      /* fine: it just comes back next page load */
    }
  }

  return (
    <AnimatePresence>
      {show && user && (
        <motion.div
          role="status"
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ duration: 0.6, ease: ease.cinematic }}
          className="fixed inset-x-3 bottom-3 z-[55] mx-auto max-w-2xl sm:bottom-6"
        >
          <motion.div
            animate={controls}
            className="glass-strong flex flex-col gap-4 rounded-2xl border-accent/30 p-4 shadow-panel sm:flex-row sm:items-center sm:p-5"
          >
            <span className="hidden size-10 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent sm:grid">
              <MailWarning className="size-5" />
            </span>
            <p className="flex-1 text-sm leading-relaxed text-muted">
              <span className="font-medium text-fg">Please verify your email.</span> We sent a link to{' '}
              <span className="text-fg">{user.email}</span>. You’ll need it to recommend, comment and like.
            </p>
            <div className="flex items-center gap-2">
              <Button size="sm" onClick={resend} loading={sending}>
                Resend email
              </Button>
              <Button size="icon-sm" variant="ghost" onClick={dismiss} aria-label="Dismiss">
                <X />
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
