import { useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'motion/react'
import { KeyRound, MailCheck, MailWarning, ShieldCheck, ShieldMinus, ShieldPlus, Trash2, Users } from 'lucide-react'
import { toast } from 'sonner'
import { changeRole, deleteUser, getUsers } from '../../api/users'
import { useAuth } from '../../auth/useAuth'
import { DeleteUserDialog } from '../../components/admin/DeleteUserDialog'
import { PageHeader } from '../../components/layout/PageHeader'
import { CountUp } from '../../components/motion'
import { Avatar, Badge, Button, ConfirmDialog, EmptyState, ErrorState, Pagination, Segmented, Skeleton, Tooltip } from '../../components/ui'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { cn } from '../../lib/cn'
import { getErrorMessage } from '../../lib/errors'
import { ease } from '../../theme/motion'
import type { Role, User } from '../../types/api'

type Filter = 'all' | 'USER' | 'ADMIN'
const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'Everyone' },
  { value: 'USER', label: 'Members' },
  { value: 'ADMIN', label: 'Admins' },
]

const usersKey = ['admin', 'users'] as const

/** /admin/users — list members, change roles, delete accounts. Admin only (guarded by the route). */
export default function AdminUsersPage() {
  useDocumentTitle('Admin · Members')
  const { user: me } = useAuth()
  const queryClient = useQueryClient()
  const [params, setParams] = useSearchParams()
  const filter: Filter = params.get('role') === 'ADMIN' ? 'ADMIN' : params.get('role') === 'USER' ? 'USER' : 'all'
  const page = Math.max(1, Number(params.get('page')) || 1)

  const [roleTarget, setRoleTarget] = useState<User | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null)

  const setQuery = (next: { role?: Filter; page?: number }) => {
    const role = next.role ?? filter
    const p = next.page ?? 1
    const q = new URLSearchParams()
    if (role !== 'all') q.set('role', role)
    if (p > 1) q.set('page', String(p))
    setParams(q, { replace: true })
  }

  const role = filter === 'all' ? undefined : filter
  const { data, isPending, isError, refetch, isPlaceholderData } = useQuery({
    queryKey: [...usersKey, { role, page }],
    queryFn: () => getUsers({ page, role }),
    placeholderData: keepPreviousData,
  })
  // Headline numbers, independent of the filter.
  const everyone = useQuery({ queryKey: [...usersKey, 'count', 'all'], queryFn: () => getUsers({ page: 1, limit: 1 }) })
  const admins = useQuery({ queryKey: [...usersKey, 'count', 'ADMIN'], queryFn: () => getUsers({ page: 1, limit: 1, role: 'ADMIN' }) })

  const roleMutation = useMutation({
    mutationFn: ({ id, role }: { id: string; role: Role }) => changeRole(id, role),
    onSuccess: ({ user }) => {
      toast.success(user.role === 'ADMIN' ? `${user.name ?? user.email} is now an admin` : `${user.name ?? user.email} is now a member`)
      void queryClient.invalidateQueries({ queryKey: usersKey })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (u: User) => deleteUser(u.id),
    onSuccess: (_, u) => {
      toast.success(`Deleted ${u.name ?? u.email}`)
      setDeleteTarget(null)
      if (data && data.users.length === 1 && page > 1) setQuery({ page: page - 1 })
      void queryClient.invalidateQueries({ queryKey: usersKey })
      // Their comments and votes are gone too.
      void queryClient.invalidateQueries({ queryKey: ['comments'] })
      void queryClient.invalidateQueries({ queryKey: ['movie'] })
      void queryClient.invalidateQueries({ queryKey: ['trending', 'here'] })
      void queryClient.invalidateQueries({ queryKey: ['movies', 'most-recommended'] })
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  return (
    <div className="pb-32">
      <PageHeader eyebrow="Admin" title="Members" intro="Everyone who has joined. Promote trusted members to admin, or remove accounts that break the rules." glow="cool">
        <Segmented value={filter} onChange={(v) => setQuery({ role: v })} options={FILTERS} label="Filter by role" layoutId="admin-role" />
        <div className="flex gap-3 text-sm">
          <Stat icon={<Users />} label="members" value={everyone.data?.pagination.total} />
          <Stat icon={<ShieldCheck />} label="admins" value={admins.data?.pagination.total} />
        </div>
      </PageHeader>

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {isPending ? (
          <TableSkeleton />
        ) : isError ? (
          <ErrorState title="Couldn’t load members" onRetry={() => void refetch()} />
        ) : data.users.length === 0 ? (
          <EmptyState icon={<Users />} title="No one here" description={filter === 'ADMIN' ? 'There are no admins yet.' : 'No members match this filter.'} />
        ) : (
          <motion.div
            key={`${filter}-${page}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: isPlaceholderData ? 0.5 : 1, y: 0 }}
            transition={{ duration: 0.4, ease: ease.out }}
            className="glass overflow-hidden rounded-3xl"
          >
            {/* Wide screens: a table */}
            <table className="hidden w-full text-left text-sm md:table">
              <caption className="sr-only">Members</caption>
              <thead className="border-b border-line text-[11px] uppercase tracking-[0.18em] text-subtle">
                <tr>
                  <th scope="col" className="px-6 py-4 font-medium">Member</th>
                  <th scope="col" className="px-4 py-4 font-medium">Role</th>
                  <th scope="col" className="px-4 py-4 font-medium">Email</th>
                  <th scope="col" className="px-4 py-4 font-medium">Sign-in</th>
                  <th scope="col" className="px-4 py-4 font-medium">Joined</th>
                  <th scope="col" className="px-6 py-4 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                <AnimatePresence initial={false}>
                  {data.users.map((u, i) => (
                    <motion.tr
                      key={u.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1, transition: { delay: i * 0.02 } }}
                      exit={{ opacity: 0 }}
                      className={cn('transition-colors hover:bg-white/[0.03]', u.id === me?.id && 'bg-accent/[0.04]')}
                    >
                      <td className="px-6 py-4">
                        <Identity user={u} isMe={u.id === me?.id} />
                      </td>
                      <td className="px-4 py-4">
                        <RoleBadge role={u.role} />
                      </td>
                      <td className="px-4 py-4">
                        <EmailStatus verified={u.isEmailVerified} />
                      </td>
                      <td className="px-4 py-4">
                        <SignIn user={u} />
                      </td>
                      <td className="px-4 py-4 text-muted">
                        <time dateTime={u.createdAt}>{joined(u.createdAt)}</time>
                      </td>
                      <td className="px-6 py-4">
                        <RowActions user={u} isMe={u.id === me?.id} onRole={setRoleTarget} onDelete={setDeleteTarget} />
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>

            {/* Small screens: cards */}
            <ul className="divide-y divide-line md:hidden">
              {data.users.map((u) => (
                <li key={u.id} className={cn('space-y-4 p-5', u.id === me?.id && 'bg-accent/[0.04]')}>
                  <Identity user={u} isMe={u.id === me?.id} />
                  <div className="flex flex-wrap items-center gap-2">
                    <RoleBadge role={u.role} />
                    <EmailStatus verified={u.isEmailVerified} />
                    <SignIn user={u} />
                    <span className="text-xs text-subtle">Joined {joined(u.createdAt)}</span>
                  </div>
                  <RowActions user={u} isMe={u.id === me?.id} onRole={setRoleTarget} onDelete={setDeleteTarget} />
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        {data && (
          <Pagination className="mt-10" page={page} totalPages={data.pagination.totalPages} onPageChange={(p) => setQuery({ page: p })} />
        )}
      </div>

      <ConfirmDialog
        open={!!roleTarget}
        onOpenChange={(open) => !open && setRoleTarget(null)}
        title={roleTarget?.role === 'ADMIN' ? 'Remove admin rights?' : 'Make this member an admin?'}
        description={
          roleTarget?.role === 'ADMIN'
            ? `${roleTarget.name ?? roleTarget.email} will become a regular member and lose access to this page.`
            : `${roleTarget?.name ?? roleTarget?.email} will be able to manage members and delete anyone’s comments.`
        }
        confirmLabel={roleTarget?.role === 'ADMIN' ? 'Make member' : 'Make admin'}
        tone={roleTarget?.role === 'ADMIN' ? 'danger' : 'default'}
        onConfirm={async () => {
          if (!roleTarget) return
          try {
            await roleMutation.mutateAsync({ id: roleTarget.id, role: roleTarget.role === 'ADMIN' ? 'USER' : 'ADMIN' })
          } catch (err) {
            toast.error(getErrorMessage(err))
          }
        }}
      />
      <DeleteUserDialog
        user={deleteTarget}
        pending={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={(u) => deleteMutation.mutate(u)}
      />
    </div>
  )
}

const joined = (iso: string) => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value?: number }) {
  return (
    <span className="glass inline-flex h-10 items-center gap-2 rounded-full px-4 text-muted [&_svg]:size-4 [&_svg]:text-accent">
      {icon}
      {value === undefined ? <Skeleton className="h-4 w-6" /> : <CountUp value={value} className="font-semibold text-fg" />} {label}
    </span>
  )
}

function Identity({ user, isMe }: { user: User; isMe: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar user={user} className="size-10" />
      <div className="min-w-0">
        <p className="flex items-center gap-2 truncate font-medium">
          {user.name ?? <span className="text-muted">No name</span>}
          {isMe && <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent">You</span>}
        </p>
        <p className="truncate text-xs text-subtle">{user.email}</p>
      </div>
    </div>
  )
}

function RoleBadge({ role }: { role: Role }) {
  return role === 'ADMIN' ? (
    <Badge tone="cool">
      <ShieldCheck className="size-3" /> Admin
    </Badge>
  ) : (
    <Badge>Member</Badge>
  )
}

function EmailStatus({ verified }: { verified: boolean }) {
  return verified ? (
    <span className="inline-flex items-center gap-1.5 text-xs text-success">
      <MailCheck className="size-3.5" /> Verified
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 text-xs text-warning">
      <MailWarning className="size-3.5" /> Unverified
    </span>
  )
}

function SignIn({ user }: { user: User }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      {user.hasPassword && (
        <Tooltip content="Email and password">
          <span className="grid size-7 place-items-center rounded-full border border-line bg-white/5 text-muted">
            <KeyRound className="size-3.5" />
          </span>
        </Tooltip>
      )}
      {user.googleLinked && (
        <Tooltip content="Google">
          <span className="grid size-7 place-items-center rounded-full border border-line bg-white/5 text-[11px] font-bold text-fg/80">G</span>
        </Tooltip>
      )}
    </span>
  )
}

function RowActions({ user, isMe, onRole, onDelete }: { user: User; isMe: boolean; onRole: (u: User) => void; onDelete: (u: User) => void }) {
  if (isMe) {
    return <p className="text-xs text-subtle md:text-right">You can’t change your own account here</p>
  }
  const admin = user.role === 'ADMIN'
  return (
    <div className="flex items-center gap-2 md:justify-end">
      <Button size="sm" variant="secondary" onClick={() => onRole(user)}>
        {admin ? <ShieldMinus /> : <ShieldPlus />}
        {admin ? 'Make member' : 'Make admin'}
      </Button>
      <Tooltip content="Delete member">
        <Button size="icon-sm" variant="danger" onClick={() => onDelete(user)} aria-label={`Delete ${user.name ?? user.email}`}>
          <Trash2 />
        </Button>
      </Tooltip>
    </div>
  )
}

function TableSkeleton() {
  return (
    <div className="glass space-y-1 rounded-3xl p-4">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="flex items-center gap-4 px-2 py-3">
          <Skeleton className="size-10 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-3 w-64" />
          </div>
          <Skeleton className="hidden h-6 w-20 rounded-full md:block" />
          <Skeleton className="h-9 w-28 rounded-full" />
        </div>
      ))}
    </div>
  )
}
