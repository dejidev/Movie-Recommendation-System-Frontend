import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import type { User } from '../../types/api'
import { Button, Dialog, Input } from '../ui'

type DeleteUserDialogProps = {
  user: User | null
  pending: boolean
  onCancel: () => void
  onConfirm: (user: User) => void
}

/** Deleting a member is permanent, so the admin types their email to confirm. */
export function DeleteUserDialog({ user, pending, onCancel, onConfirm }: DeleteUserDialogProps) {
  return (
    <Dialog
      open={!!user}
      onOpenChange={(open) => !open && !pending && onCancel()}
      title="Delete this member?"
      description="This permanently removes their account along with their comments, likes, lists and ratings. It can’t be undone."
    >
      {/* Keyed so the typed confirmation resets for each user. */}
      {user && <Confirm key={user.id} user={user} pending={pending} onCancel={onCancel} onConfirm={onConfirm} />}
    </Dialog>
  )
}

function Confirm({ user, pending, onCancel, onConfirm }: { user: User; pending: boolean; onCancel: () => void; onConfirm: (user: User) => void }) {
  const [typed, setTyped] = useState('')
  const matches = typed.trim().toLowerCase() === user.email.toLowerCase()

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (matches) onConfirm(user)
      }}
      className="space-y-5"
    >
      <div className="flex items-start gap-3 rounded-2xl border border-danger/30 bg-danger/10 p-4 text-sm">
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-danger" />
        <p className="min-w-0">
          <span className="font-medium text-fg">{user.name ?? 'Unnamed member'}</span>
          <span className="block truncate text-muted">{user.email}</span>
        </p>
      </div>
      <Input
        label="Type their email to confirm"
        placeholder={user.email}
        value={typed}
        onChange={(e) => setTyped(e.target.value)}
        autoComplete="off"
        spellCheck={false}
        autoFocus
      />
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button type="button" variant="ghost" onClick={onCancel} disabled={pending}>
          Cancel
        </Button>
        <Button type="submit" variant="danger" disabled={!matches} loading={pending}>
          Delete permanently
        </Button>
      </div>
    </form>
  )
}
