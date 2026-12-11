import { useState } from 'react'
import { toast } from 'sonner'
import { useAuth } from '../auth/useAuth'
import { nudgeVerifyBanner } from '../lib/events'
import { LoginPrompt } from '../components/movie/detail/LoginPrompt'

/**
 * For actions that need a verified account. `gate(reason)` returns true when the user may go ahead;
 * guests get the join dialog (render `prompt`), unverified users a nudge toward the verify banner.
 */
export function useActionGate() {
  const { user, isVerified, isAdmin } = useAuth()
  const [reason, setReason] = useState<string | null>(null)

  const gate = (why: string) => {
    if (!user) {
      setReason(why)
      return false
    }
    if (!isVerified) {
      nudgeVerifyBanner()
      toast.error('Verify your email first. Check your inbox for the link.')
      return false
    }
    return true
  }

  return { gate, user, isVerified, isAdmin, prompt: <LoginPrompt reason={reason} onClose={() => setReason(null)} /> }
}
