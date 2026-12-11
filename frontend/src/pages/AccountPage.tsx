import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Bookmark, Check, Eye, KeyRound, LogOut, Mail, MailWarning, Minus, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import { authApi } from '../api/auth'
import { useAuth } from '../auth/useAuth'
import { tokenStore } from '../lib/api'
import { cn } from '../lib/cn'
import { getErrorMessage, getFieldErrors, getStatus } from '../lib/errors'
import { collectErrors, validatePassword } from '../lib/validation'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { PasswordStrength } from '../components/auth/PasswordStrength'
import { Reveal, RevealGroup, RevealItem, TextReveal } from '../components/motion'
import { Alert, Avatar, Badge, Button, PasswordInput } from '../components/ui'
import type { User } from '../types/api'

export default function AccountPage() {
  useDocumentTitle('Your account')
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  if (!user) return null // RequireAuth guarantees a user; this keeps TypeScript happy

  const since = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(new Date(user.createdAt))

  return (
    <div className="mx-auto max-w-5xl px-5 pb-28 sm:px-8">
      {/* Profile */}
      <section className="relative flex flex-col gap-8 py-10 sm:flex-row sm:items-end sm:py-16">
        <div className="pointer-events-none absolute -left-20 -top-10 -z-10 h-72 w-[480px] rounded-full bg-accent/10 blur-[100px]" />
        <motion.div initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
          <Avatar user={user} className="size-24 text-3xl shadow-glow ring-2 ring-accent/40 sm:size-28" />
        </motion.div>
        <div className="min-w-0">
          <Reveal y={10}>
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.35em] text-accent">Your account</p>
          </Reveal>
          <TextReveal as="h1" text={user.name ?? 'Movie lover'} immediate className="text-display font-bold" />
          <Reveal delay={0.2} y={10} className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted">
            <span className="mr-2">{user.email}</span>
            {user.role === 'ADMIN' && <Badge tone="cool">Admin</Badge>}
            {user.isEmailVerified ? (
              <Badge tone="success">
                <Check /> Verified
              </Badge>
            ) : (
              <Badge tone="accent">Not verified</Badge>
            )}
            <Badge>Member since {since}</Badge>
          </Reveal>
        </div>
      </section>

      <RevealGroup className="grid gap-5 md:grid-cols-2">
        {!user.isEmailVerified && (
          <RevealItem className="md:col-span-2">
            <VerifyCard email={user.email} />
          </RevealItem>
        )}

        <RevealItem className="md:row-span-2">
          <Card icon={<KeyRound />} title={user.hasPassword ? 'Change password' : 'Add a password'}>
            {user.hasPassword ? (
              <ChangePasswordForm />
            ) : (
              <div className="space-y-5">
                <p className="text-sm leading-relaxed text-muted">
                  You sign in with Google, so your account has no password yet. Add one if you’d also like to log in
                  with your email. We’ll email you a secure link.
                </p>
                <Button asChild variant="secondary">
                  <Link to={`/forgot-password?email=${encodeURIComponent(user.email)}`}>Email me a link</Link>
                </Button>
              </div>
            )}
          </Card>
        </RevealItem>

        <RevealItem>
          <Card icon={<ShieldCheck />} title="Sign-in methods">
            <ul className="divide-y divide-line">
              <Method label="Email & password" on={user.hasPassword} detail={user.hasPassword ? user.email : 'Not set up'} />
              <Method
                label="Google"
                on={user.googleLinked}
                detail={user.googleLinked ? 'Linked' : `Log in with Google using ${user.email} to link it`}
              />
            </ul>
          </Card>
        </RevealItem>

        <RevealItem>
          <Card icon={<Bookmark />} title="Your lists">
            <div className="grid grid-cols-2 gap-3">
              <ListLink to="/me/watchlist" icon={<Bookmark />} label="Watchlist" />
              <ListLink to="/me/watched" icon={<Eye />} label="Watched" />
            </div>
          </Card>
        </RevealItem>
      </RevealGroup>

      <Reveal className="mt-10 flex justify-end">
        <Button
          variant="ghost"
          onClick={async () => {
            await logout()
            toast('You’re logged out.')
            navigate('/')
          }}
        >
          <LogOut /> Log out
        </Button>
      </Reveal>
    </div>
  )
}

function Card({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <section className="glass h-full rounded-3xl p-6 shadow-panel sm:p-8">
      <h2 className="mb-6 flex items-center gap-3 font-display text-xl font-semibold tracking-tight">
        <span className="grid size-9 place-items-center rounded-xl bg-accent/12 text-accent [&_svg]:size-4">{icon}</span>
        {title}
      </h2>
      {children}
    </section>
  )
}

function Method({ label, on, detail }: { label: string; on: boolean; detail: string }) {
  return (
    <li className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <p className="text-sm font-medium">{label}</p>
        <p className="truncate text-xs text-subtle">{detail}</p>
      </div>
      <span
        className={cn(
          'grid size-7 shrink-0 place-items-center rounded-full',
          on ? 'bg-success/15 text-success' : 'bg-white/5 text-subtle',
        )}
        aria-label={on ? 'On' : 'Off'}
      >
        {on ? <Check className="size-3.5" /> : <Minus className="size-3.5" />}
      </span>
    </li>
  )
}

function ListLink({ to, icon, label }: { to: string; icon: ReactNode; label: string }) {
  return (
    <Link
      to={to}
      className="group flex flex-col gap-6 rounded-2xl border border-line bg-white/[0.02] p-4 transition hover:border-accent/40 hover:bg-white/[0.04] [&_svg]:size-5"
    >
      <span className="text-accent transition-transform group-hover:-translate-y-0.5">{icon}</span>
      <span className="text-sm font-medium">{label}</span>
    </Link>
  )
}

function VerifyCard({ email }: { email: string }) {
  const [sending, setSending] = useState(false)
  async function resend() {
    setSending(true)
    try {
      const res = await authApi.resendVerification()
      toast.success(res.message || 'Verification email sent.')
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSending(false)
    }
  }
  return (
    <section className="flex flex-col gap-5 rounded-3xl border border-accent/30 bg-accent/[0.07] p-6 sm:flex-row sm:items-center sm:p-8">
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent/15 text-accent">
        <MailWarning className="size-6" />
      </span>
      <div className="flex-1">
        <h2 className="font-display text-lg font-semibold">Verify your email to join in</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          We sent a link to <span className="text-fg">{email}</span>. Until you open it you can browse, but not recommend,
          comment or like.
        </p>
      </div>
      <Button onClick={resend} loading={sending}>
        <Mail /> Resend email
      </Button>
    </section>
  )
}

function ChangePasswordForm() {
  const { setUser, user } = useAuth()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const found = collectErrors({
      currentPassword: current ? undefined : 'Enter your current password',
      newPassword: validatePassword(next) ?? (next === current ? 'Choose a password different from your current one' : undefined),
      confirm: confirm === next ? undefined : 'Passwords don’t match',
    })
    setErrors(found)
    setFormError(null)
    if (Object.keys(found).length) return

    setSubmitting(true)
    try {
      const res = await authApi.changePassword(current, next)
      tokenStore.set(res.token) // Bearer mode only; the cookie is refreshed by the server
      if (user) setUser({ ...user, hasPassword: true } satisfies User)
      setCurrent('')
      setNext('')
      setConfirm('')
      toast.success('Password changed. Other devices have been logged out.')
    } catch (error) {
      if (getStatus(error) === 401) setErrors({ currentPassword: 'That’s not your current password' })
      else {
        const fields = getFieldErrors(error)
        setErrors(fields)
        if (!Object.keys(fields).length) setFormError(getErrorMessage(error))
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <AnimatePresence>{formError && <Alert>{formError}</Alert>}</AnimatePresence>
      <PasswordInput
        label="Current password"
        autoComplete="current-password"
        value={current}
        onChange={(e) => setCurrent(e.target.value)}
        error={errors.currentPassword}
      />
      <PasswordInput
        label="New password"
        autoComplete="new-password"
        placeholder="8–72 characters"
        maxLength={72}
        value={next}
        onChange={(e) => setNext(e.target.value)}
        error={errors.newPassword}
      />
      <PasswordStrength password={next} />
      <PasswordInput
        label="Confirm new password"
        autoComplete="new-password"
        maxLength={72}
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
        error={errors.confirm}
      />
      <p className="text-xs leading-relaxed text-subtle">Changing it logs you out everywhere else.</p>
      <Button type="submit" loading={submitting}>
        Update password
      </Button>
    </form>
  )
}
