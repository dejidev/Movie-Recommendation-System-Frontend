import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Mail, MailCheck, UserRound } from 'lucide-react'
import { toast } from 'sonner'
import { authApi } from '../../api/auth'
import { useAuth } from '../../auth/useAuth'
import { getErrorMessage, getFieldErrors } from '../../lib/errors'
import { safeNext } from '../../lib/redirect'
import { collectErrors, validateEmail, validateName, validatePassword } from '../../lib/validation'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { ease } from '../../theme/motion'
import { AuthHeading, OrDivider } from '../../components/auth/AuthHeading'
import { GoogleButton } from '../../components/auth/GoogleButton'
import { PasswordStrength } from '../../components/auth/PasswordStrength'
import { Alert, Button, Input, PasswordInput } from '../../components/ui'

export default function RegisterPage() {
  useDocumentTitle('Create an account')
  const { register, status } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = safeNext(params)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [signedUp, setSignedUp] = useState<{ email: string; message?: string } | null>(null)

  if (signedUp) return <CheckInbox email={signedUp.email} message={signedUp.message} next={next} />
  if (status === 'authenticated' && !submitting) return <Navigate to={next} replace />

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const found = collectErrors({ name: validateName(name), email: validateEmail(email), password: validatePassword(password) })
    setErrors(found)
    setFormError(null)
    if (Object.keys(found).length) return

    setSubmitting(true)
    try {
      const res = await register({ name: name.trim() || undefined, email: email.trim(), password })
      setSignedUp({ email: res.user.email, message: res.message })
    } catch (error) {
      const fields = getFieldErrors(error)
      setErrors(fields)
      if (!Object.keys(fields).length) setFormError(getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <AuthHeading kicker="Join free" title="Take your seat.">
        Already a member?{' '}
        <Link to={`/login${params.toString() ? `?${params}` : ''}`} className="text-accent underline-offset-4 hover:underline">
          Log in
        </Link>
      </AuthHeading>

      <GoogleButton
        text="signup_with"
        onSuccess={({ user, created }) => {
          toast.success(created ? `Welcome to the community${user.name ? `, ${user.name.split(' ')[0]}` : ''}!` : 'Welcome back.')
          navigate(next, { replace: true })
        }}
      />
      <OrDivider />

      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <AnimatePresence>{formError && <Alert>{formError}</Alert>}</AnimatePresence>
        <Input
          label="Name"
          autoComplete="name"
          icon={<UserRound />}
          placeholder="How should we credit you?"
          hint="Optional. Shown next to your comments."
          maxLength={100}
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={errors.name}
        />
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          icon={<Mail />}
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />
        <PasswordInput
          label="Password"
          autoComplete="new-password"
          placeholder="8–72 characters"
          maxLength={72}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
        <PasswordStrength password={password} />
        <Button type="submit" size="lg" className="w-full" loading={submitting}>
          Create account <ArrowRight />
        </Button>
      </form>
    </div>
  )
}

/** Shown right after signing up: the account exists and is logged in, but the email needs verifying. */
function CheckInbox({ email, message, next }: { email: string; message?: string; next: string }) {
  const [sending, setSending] = useState(false)

  async function resend() {
    setSending(true)
    try {
      const res = await authApi.resendVerification()
      toast.success(res.message || 'Sent again. Check your inbox.')
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="text-center">
      <motion.div
        initial={{ scale: 0.6, opacity: 0, rotate: -12 }}
        animate={{ scale: 1, opacity: 1, rotate: 0 }}
        transition={{ duration: 0.9, ease: ease.cinematic }}
        className="relative mx-auto mb-8 grid size-20 place-items-center rounded-3xl bg-accent/15 text-accent"
      >
        <span className="absolute inset-0 animate-ping rounded-3xl bg-accent/10" />
        <MailCheck className="size-9" />
      </motion.div>
      <AuthHeading kicker="You’re in" title="Check your inbox.">
        We sent a verification link to <span className="text-fg">{email}</span>. Open it to start recommending,
        commenting and liking. The link works for 24 hours.
      </AuthHeading>
      {message && <p className="-mt-4 mb-6 text-xs text-subtle">{message}</p>}
      <div className="flex flex-col gap-3">
        <Button asChild size="lg">
          <Link to={next}>
            Start exploring <ArrowRight />
          </Link>
        </Button>
        <Button size="lg" variant="ghost" onClick={resend} loading={sending}>
          Didn’t get it? Send again
        </Button>
      </div>
    </div>
  )
}
