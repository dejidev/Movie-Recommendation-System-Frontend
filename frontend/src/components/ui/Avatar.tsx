import { cn } from '../../lib/cn'
import type { User } from '../../types/api'

function initials(user: Pick<User, 'name' | 'email'>) {
  const source = user.name?.trim() || user.email
  const parts = source.split(/[\s@._-]+/).filter(Boolean)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[1][0] : '')).toUpperCase() || '?'
}

/** Initials on a gradient picked from the user's id, so each person keeps their colour. */
export function Avatar({ user, className }: { user: Pick<User, 'id' | 'name' | 'email'>; className?: string }) {
  const hue = [...user.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7)
  return (
    <span
      aria-hidden
      className={cn('grid size-9 shrink-0 place-items-center rounded-full text-xs font-semibold text-white ring-1 ring-white/15', className)}
      style={{ background: `linear-gradient(135deg, hsl(${hue} 70% 45%), hsl(${(hue + 50) % 360} 70% 30%))` }}
    >
      {initials(user)}
    </span>
  )
}
