import { useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Bookmark, BookmarkCheck, Eye, ThumbsDown, ThumbsUp } from 'lucide-react'
import { toast } from 'sonner'
import { useActionGate } from '../../../hooks/useActionGate'
import { cn } from '../../../lib/cn'
import { getErrorMessage, isEmailNotVerifiedError } from '../../../lib/errors'
import { useUpdateMyStatus } from '../../../hooks/useMovie'
import { spring } from '../../../theme/motion'
import type { Movie, MyStatus } from '../../../types/api'
import { Tooltip } from '../../ui'

type Field = 'inWatchlist' | 'watched' | 'up' | 'down'

const NO_STATUS: MyStatus = { watched: false, recommend: null, inWatchlist: false }

type MyActionsProps = {
  movie: Movie
  /** The id used in the URL (TMDB id or UUID) — the cache key for this movie. */
  routeId: string
  variant?: 'hero' | 'compact'
  className?: string
}

/**
 * Watchlist · Watched · 👍 · 👎. Guests are invited to join; unverified users are pointed
 * at the verify banner. The buttons reflect what the server says after each change.
 */
export function MyActions({ movie, routeId, variant = 'hero', className }: MyActionsProps) {
  const { gate, prompt } = useActionGate()
  const mutation = useUpdateMyStatus(routeId)
  const [pending, setPending] = useState<Field | null>(null)
  const me = movie.me ?? NO_STATUS
  const stats = movie.stats
  const loadingDetails = !movie.stats // still showing cached list data

  async function run(field: Field, body: Partial<MyStatus>, success?: string) {
    if (!gate(promptText[field])) return
    setPending(field)
    try {
      await mutation.mutateAsync(body)
      if (success) toast.success(success)
    } catch (error) {
      if (!isEmailNotVerifiedError(error)) toast.error(getErrorMessage(error))
    } finally {
      setPending(null)
    }
  }

  const compact = variant === 'compact'
  const disabled = loadingDetails || pending !== null

  return (
    <>
      <div className={cn('flex flex-wrap items-center gap-2', className)}>
        <ActionButton
          compact={compact}
          active={me.inWatchlist}
          pending={pending === 'inWatchlist'}
          disabled={disabled}
          label={me.inWatchlist ? 'In watchlist' : 'Watchlist'}
          tooltip={me.inWatchlist ? 'Remove from watchlist' : 'Save for later'}
          onClick={() =>
            run('inWatchlist', { inWatchlist: !me.inWatchlist }, me.inWatchlist ? 'Removed from your watchlist' : 'Saved to your watchlist')
          }
          icon={
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={String(me.inWatchlist)}
                initial={{ y: -14, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 10, opacity: 0 }}
                transition={spring.snappy}
                className="grid"
              >
                {me.inWatchlist ? <BookmarkCheck className="fill-current" /> : <Bookmark />}
              </motion.span>
            </AnimatePresence>
          }
        />
        <ActionButton
          compact={compact}
          active={me.watched}
          pending={pending === 'watched'}
          disabled={disabled}
          label={me.watched ? 'Watched' : 'Mark watched'}
          tooltip={me.watched ? 'Unmark as watched (also clears your 👍/👎)' : 'Mark as watched'}
          onClick={() => run('watched', { watched: !me.watched })}
          icon={me.watched ? <DrawnCheck /> : <Eye />}
        />

        {!compact && <span className="mx-1 hidden h-8 w-px bg-line sm:block" aria-hidden />}

        <ThumbButton
          compact={compact}
          kind="up"
          active={me.recommend === 'UP'}
          count={stats?.thumbsUp}
          pending={pending === 'up'}
          disabled={disabled}
          onClick={() => run('up', { recommend: me.recommend === 'UP' ? null : 'UP' })}
        />
        <ThumbButton
          compact={compact}
          kind="down"
          active={me.recommend === 'DOWN'}
          count={stats?.thumbsDown}
          pending={pending === 'down'}
          disabled={disabled}
          onClick={() => run('down', { recommend: me.recommend === 'DOWN' ? null : 'DOWN' })}
        />
      </div>

      {prompt}
    </>
  )
}

const promptText: Record<Field, string> = {
  inWatchlist: 'Build a watchlist of films to see next.',
  watched: 'Keep track of everything you’ve watched.',
  up: 'Recommend films you love to the community.',
  down: 'Let the community know what didn’t land for you.',
}

type ActionButtonProps = {
  compact: boolean
  active: boolean
  pending: boolean
  disabled: boolean
  label: string
  tooltip: string
  icon: ReactNode
  onClick: () => void
}

function ActionButton({ compact, active, pending, disabled, label, tooltip, icon, onClick }: ActionButtonProps) {
  const button = (
    <motion.button
      type="button"
      whileTap={{ scale: 0.92 }}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      aria-label={compact ? label : undefined}
      className={cn(
        'relative inline-flex h-11 select-none items-center gap-2 rounded-full border text-sm font-medium transition-colors duration-300 disabled:cursor-not-allowed [&_svg]:size-[18px]',
        compact ? 'w-11 justify-center' : 'px-5',
        active ? 'border-accent/50 bg-accent/15 text-accent' : 'glass text-fg hover:border-line-strong hover:bg-white/10',
        disabled && !pending && 'opacity-60',
      )}
    >
      <span className={cn('grid transition-opacity', pending && 'animate-pulse')}>{icon}</span>
      {!compact && <span>{label}</span>}
    </motion.button>
  )
  return <Tooltip content={tooltip}>{button}</Tooltip>
}

function ThumbButton({
  compact,
  kind,
  active,
  count,
  pending,
  disabled,
  onClick,
}: {
  compact: boolean
  kind: 'up' | 'down'
  active: boolean
  count: number | undefined
  pending: boolean
  disabled: boolean
  onClick: () => void
}) {
  const [bursts, setBursts] = useState(0)
  const Icon = kind === 'up' ? ThumbsUp : ThumbsDown
  const label = kind === 'up' ? 'Recommend' : 'Not for me'
  return (
    <Tooltip content={active ? `Remove your ${kind === 'up' ? '👍' : '👎'}` : `${label} (also marks it watched)`}>
      <motion.button
        type="button"
        whileTap={{ scale: 0.88 }}
        onClick={() => {
          if (!active && kind === 'up') setBursts((b) => b + 1)
          onClick()
        }}
        disabled={disabled}
        aria-pressed={active}
        aria-label={label}
        className={cn(
          'relative inline-flex h-11 select-none items-center gap-2 rounded-full border text-sm font-medium tabular-nums transition-colors duration-300 disabled:cursor-not-allowed [&_svg]:size-[18px]',
          compact ? 'w-11 justify-center' : 'px-4',
          active
            ? kind === 'up'
              ? 'border-accent/50 bg-accent/15 text-accent'
              : 'border-cool/50 bg-cool/15 text-cool'
            : 'glass text-fg hover:border-line-strong hover:bg-white/10',
          disabled && !pending && 'opacity-60',
        )}
      >
        <motion.span
          key={String(active)}
          initial={{ rotate: active ? (kind === 'up' ? -25 : 25) : 0, scale: active ? 1.3 : 1 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={spring.snappy}
          className={cn('grid', pending && 'animate-pulse')}
        >
          <Icon className={cn(active && 'fill-current')} />
        </motion.span>
        {!compact && count !== undefined && <span>{count.toLocaleString()}</span>}
        <Burst key={bursts} play={bursts > 0} />
      </motion.button>
    </Tooltip>
  )
}

/** Gold sparks flying out of a button. */
function Burst({ play }: { play: boolean }) {
  if (!play) return null
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0">
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2
        return (
          <motion.span
            key={i}
            className="absolute left-1/2 top-1/2 size-1.5 rounded-full bg-accent"
            initial={{ x: '-50%', y: '-50%', scale: 1, opacity: 1 }}
            animate={{ x: `calc(-50% + ${Math.cos(a) * 34}px)`, y: `calc(-50% + ${Math.sin(a) * 34}px)`, scale: 0, opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          />
        )
      })}
    </span>
  )
}

function DrawnCheck() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
      <motion.path d="M4 12.5 9.5 18 20 6.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45, ease: 'easeOut' }} />
    </svg>
  )
}

