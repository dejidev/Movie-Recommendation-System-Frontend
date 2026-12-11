import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { toast } from 'sonner'
import { authApi } from '../../api/auth'
import { useAuth } from '../../auth/useAuth'
import { getErrorMessage, getFieldErrors, getStatus } from '../../lib/errors'
import { collectErrors, validatePassword } from '../../lib/validation'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { AuthHeading } from '../../components/auth/AuthHeading'
import { PasswordStrength } from '../../components/auth/PasswordStrength'
import { Alert, Button, PasswordInput } from '../../components/ui'

/** Opened from the reset email: /reset-password/:token. Success also logs the user in. */
export default function ResetPasswordPage() {
  useDocumentTitle('Choose a new password')
  const { token = '' } = useParams()
  const { completeSession } = useAuth()
  const navigate = useNavigate()

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<{ message: string; expired: boolean } | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const found = collectErrors({
      password: validatePassword(password),
      confirm: confirm === password ? undefined : 'Passwords don’t match',
    })
    setErrors(found)
    setFormError(null)
    if (Object.keys(found).length) return

    setSubmitting(true)
    try {
      const res = await authApi.resetPassword(token, password)
      completeSession(res)
      toast.success('Password updated. You’re logged in.')
      navigate('/', { replace: true })
    } catch (error) {
      const fields = getFieldErrors(error)
      setErrors(fields)
      if (!Object.keys(fields).length) {
        setFormError({ message: getErrorMessage(error), expired: getStatus(error) === 400 })
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <AuthHeading kicker="New password" title="Choose a new password.">
        Make it at least 8 characters. Afterwards you’ll be logged in straight away.
      </AuthHeading>
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <AnimatePresence>
          {formError && (
            <Alert>
              {formError.expired ? (
                <>
                  This link is invalid or has expired. Reset links work once and last 15 minutes.{' '}
                  <Link to="/forgot-password">Request a new link</Link>.
                </>
              ) : (
                formError.message
              )}
            </Alert>
          )}
        </AnimatePresence>
        <PasswordInput
          label="New password"
          autoComplete="new-password"
          placeholder="8–72 characters"
          maxLength={72}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          autoFocus
        />
        <PasswordStrength password={password} />
        <PasswordInput
          label="Confirm password"
          autoComplete="new-password"
          placeholder="Type it again"
          maxLength={72}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={errors.confirm}
        />
        <Button type="submit" size="lg" className="w-full" loading={submitting}>
          Save and log in <ArrowRight />
        </Button>
      </form>
    </div>
  )
}
