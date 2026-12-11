import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Mail } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '../../auth/useAuth'
import { getErrorMessage, getFieldErrors, getStatus } from '../../lib/errors'
import { safeNext } from '../../lib/redirect'
import { collectErrors, validateEmail } from '../../lib/validation'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { AuthHeading, OrDivider } from '../../components/auth/AuthHeading'
import { GoogleButton } from '../../components/auth/GoogleButton'
import { Alert, Button, Input, PasswordInput } from '../../components/ui'

export default function LoginPage() {
  useDocumentTitle('Log in')
  const { login, status } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = safeNext(params)

  const [email, setEmail] = useState(params.get('email') ?? '')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<{ message: string; wrongCredentials: boolean } | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  // Already logged in (and not mid-login): go where they were heading.
  if (status === 'authenticated' && !done && !submitting) return <Navigate to={next} replace />

  function welcome(name: string | null) {
    setDone(true)
    toast.success(name ? `Welcome back, ${name.split(' ')[0]}.` : 'Welcome back.')
    navigate(next, { replace: true })
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const found = collectErrors({ email: validateEmail(email), password: password ? undefined : 'Enter your password' })
    setErrors(found)
    setFormError(null)
    if (Object.keys(found).length) return

    setSubmitting(true)
    try {
      const user = await login({ email: email.trim(), password })
      welcome(user.name)
    } catch (error) {
      setErrors(getFieldErrors(error))
      setFormError({ message: getErrorMessage(error), wrongCredentials: getStatus(error) === 401 })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <AuthHeading kicker="Log in" title="Welcome back.">
        New here?{' '}
        <Link to={`/register${params.toString() ? `?${params}` : ''}`} className="text-accent underline-offset-4 hover:underline">
          Create a free account
        </Link>
      </AuthHeading>

      <GoogleButton text="signin_with" onSuccess={({ user }) => welcome(user.name)} />
      <OrDivider />

      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <AnimatePresence>
          {formError && (
            <Alert>
              {formError.message}
              {formError.wrongCredentials && (
                <span className="mt-1 block text-danger/80">
                  Signed up with Google? Use the Google button above instead.
                </span>
              )}
            </Alert>
          )}
        </AnimatePresence>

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
          autoFocus={!email}
        />
        <PasswordInput
          label="Password"
          autoComplete="current-password"
          placeholder="Your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          autoFocus={!!email}
          aside={
            <Link
              to={`/forgot-password${email ? `?email=${encodeURIComponent(email.trim())}` : ''}`}
              className="text-xs text-muted transition-colors hover:text-accent"
            >
              Forgot password?
            </Link>
          }
        />

        <motion.div layout>
          <Button type="submit" size="lg" className="w-full" loading={submitting}>
            Log in <ArrowRight />
          </Button>
        </motion.div>
      </form>
    </div>
  )
}
