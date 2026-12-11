import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, LinkIcon } from 'lucide-react'
import { toast } from 'sonner'
import { authApi } from '../../api/auth'
import { useAuth } from '../../auth/useAuth'
import { getErrorMessage, getStatus } from '../../lib/errors'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { ease } from '../../theme/motion'
import { AuthHeading } from '../../components/auth/AuthHeading'
import { SuccessMark } from '../../components/auth/SuccessMark'
import { Button, Spinner } from '../../components/ui'

/** Opened from the verification email: /verify-email/:token. The link works once. */
export default function VerifyEmailPage() {
  useDocumentTitle('Verify email')
  const { token = '' } = useParams()
  const { user, status, setUser, refresh } = useAuth()

  // A query (not an effect) so React's double-mount in development can't spend the one-time token twice.
  const verify = useQuery({
    queryKey: ['verify-email', token],
    queryFn: () => authApi.verifyEmail(token),
    enabled: !!token,
    retry: false,
    staleTime: Infinity,
    gcTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })

  // Update the signed-in user so the verify banner disappears.
  const verifiedUser = verify.data?.user
  useEffect(() => {
    if (!verifiedUser) return
    if (user?.id === verifiedUser.id) {
      if (!user.isEmailVerified) setUser(verifiedUser)
    } else if (status === 'authenticated') void refresh()
  }, [verifiedUser, user, status, setUser, refresh])

  if (verify.isPending) {
    return (
      <div className="flex flex-col items-center gap-6 py-12 text-center">
        <Spinner className="size-10 text-accent" label="Verifying your email" />
        <p className="text-muted">Checking your link…</p>
      </div>
    )
  }

  if (verify.isError) {
    const badLink = getStatus(verify.error) === 400
    return (
      <div>
        <AuthHeading kicker="Link problem" title={badLink ? 'This link has expired.' : 'We couldn’t verify you.'}>
          {badLink
            ? 'Verification links work once and last 24 hours. Request a fresh one and use the newest email.'
            : getErrorMessage(verify.error)}
        </AuthHeading>
        <ResendOrLogin canResend={status === 'authenticated' && !user?.isEmailVerified} retry={badLink ? undefined : () => verify.refetch()} />
      </div>
    )
  }

  return (
    <motion.div className="text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <SuccessMark />
      <AuthHeading kicker="Verified" title="You’re all set.">
        {verify.data?.message ?? 'Your email is verified.'} You can now recommend films, join discussions and like comments.
      </AuthHeading>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, ease: ease.cinematic, duration: 0.6 }}>
        <Button asChild size="lg" className="w-full" magnetic>
          <Link to={status === 'authenticated' ? '/movies' : '/login'}>
            {status === 'authenticated' ? 'Find something to watch' : 'Log in'} <ArrowRight />
          </Link>
        </Button>
      </motion.div>
    </motion.div>
  )
}

function ResendOrLogin({ canResend, retry }: { canResend: boolean; retry?: () => void }) {
  const [sending, setSending] = useState(false)

  async function resend() {
    setSending(true)
    try {
      const res = await authApi.resendVerification()
      toast.success(res.message || 'A new link is on its way.')
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {retry && (
        <Button size="lg" onClick={retry}>
          Try again
        </Button>
      )}
      {canResend ? (
        <Button size="lg" variant={retry ? 'secondary' : 'primary'} onClick={resend} loading={sending}>
          <LinkIcon /> Send a new link
        </Button>
      ) : (
        <Button asChild size="lg" variant={retry ? 'secondary' : 'primary'}>
          <Link to="/login?next=/account">Log in to get a new link</Link>
        </Button>
      )}
    </div>
  )
}
