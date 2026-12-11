import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, Mail, Send } from 'lucide-react'
import { authApi } from '../../api/auth'
import { getErrorMessage, getFieldErrors } from '../../lib/errors'
import { collectErrors, validateEmail } from '../../lib/validation'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { ease } from '../../theme/motion'
import { AuthHeading } from '../../components/auth/AuthHeading'
import { Alert, Button, Input } from '../../components/ui'

export default function ForgotPasswordPage() {
  useDocumentTitle('Reset your password')
  const [params] = useSearchParams()
  const [email, setEmail] = useState(params.get('email') ?? '')
  const [error, setError] = useState<string | undefined>()
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const found = collectErrors({ email: validateEmail(email) })
    setError(found.email)
    setFormError(null)
    if (found.email) return
    setSubmitting(true)
    try {
      await authApi.forgotPassword(email.trim())
      setSentTo(email.trim())
    } catch (err) {
      const fields = getFieldErrors(err)
      setError(fields.email)
      if (!fields.email) setFormError(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  if (sentTo) {
    return (
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: ease.cinematic }}>
        <motion.div
          initial={{ x: -40, y: 20, opacity: 0, rotate: -20 }}
          animate={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
          transition={{ duration: 0.9, ease: ease.cinematic }}
          className="mb-8 grid size-16 place-items-center rounded-2xl bg-accent/15 text-accent"
        >
          <Send className="size-7" />
        </motion.div>
        <AuthHeading kicker="On its way" title="Check your email.">
          If an account exists for <span className="text-fg">{sentTo}</span>, a reset link is on its way. It works once
          and expires in <span className="text-fg">15 minutes</span>.
        </AuthHeading>
        <div className="flex flex-col gap-3">
          <Button asChild size="lg" variant="secondary">
            <Link to={`/login?email=${encodeURIComponent(sentTo)}`}>
              <ArrowLeft /> Back to log in
            </Link>
          </Button>
          <Button size="lg" variant="ghost" onClick={() => setSentTo(null)}>
            Use a different email
          </Button>
        </div>
      </motion.div>
    )
  }

  return (
    <div>
      <AuthHeading kicker="Forgot password" title="Let’s get you back in.">
        Enter your email and we’ll send you a link to choose a new password. Signed up with Google? This also lets you add
        a password.
      </AuthHeading>
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <AnimatePresence>{formError && <Alert>{formError}</Alert>}</AnimatePresence>
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          icon={<Mail />}
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={error}
          autoFocus
        />
        <Button type="submit" size="lg" className="w-full" loading={submitting}>
          Send reset link
        </Button>
        <p className="text-center text-sm text-muted">
          Remembered it?{' '}
          <Link to="/login" className="text-accent underline-offset-4 hover:underline">
            Log in
          </Link>
        </p>
      </form>
    </div>
  )
}
