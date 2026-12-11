import { useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { BookmarkMinus, Eye, EyeOff, ThumbsDown, ThumbsUp } from 'lucide-react'
import { toast } from 'sonner'
import type { MyList } from '../../api/me'
import { useUpdateMyStatus } from '../../hooks/useMovie'
import { useApplyStatusToLists } from '../../hooks/useMyList'
import { cn } from '../../lib/cn'
import { getErrorMessage } from '../../lib/errors'
import type { Movie, MyStatus } from '../../types/api'
import { MovieCard } from '../movie/MovieCard'
import { Tooltip } from '../ui'

/** A film in my watchlist or watched list, with quick actions that appear on hover. */
export function ListCard({ movie, list }: { movie: Movie; list: MyList }) {
  const update = useUpdateMyStatus(String(movie.tmdbId))
  const apply = useApplyStatusToLists()
  const [busy, setBusy] = useState(false)
  const me = movie.me ?? { watched: list === 'watched', inWatchlist: list === 'watchlist', recommend: null }

  async function change(body: Partial<MyStatus>, done?: (me: MyStatus) => void) {
    setBusy(true)
    try {
      const res = await update.mutateAsync(body)
      apply(movie.tmdbId, res.me)
      done?.(res.me)
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const undo = (body: Partial<MyStatus>) => ({ label: 'Undo', onClick: () => void change(body) })

  const removeFromWatchlist = () =>
    change({ inWatchlist: false }, () => toast(`Removed “${movie.title}” from your watchlist`, { action: undo({ inWatchlist: true }) }))

  const markWatched = () =>
    change({ watched: true }, (next) =>
      toast.success(`Marked “${movie.title}” as watched`, { description: next.inWatchlist ? undefined : 'It’s moved to your Watched list.' }),
    )

  const unwatch = () => {
    const before = { watched: true, recommend: me.recommend }
    change({ watched: false }, () => toast(`Removed “${movie.title}” from Watched`, { action: undo(before) }))
  }

  const verdict = (v: 'UP' | 'DOWN') => change({ recommend: me.recommend === v ? null : v })

  return (
    <div className="group/item relative">
      <MovieCard movie={movie} meta={list === 'watched' ? <Verdict value={me.recommend} /> : undefined} />

      {/* Quick actions: on hover with a mouse, always on touch screens */}
      <div
        className={cn(
          'absolute left-2.5 top-2.5 z-10 flex flex-col gap-1.5 transition duration-300 [@media(hover:hover)]:-translate-x-1 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/item:translate-x-0 [@media(hover:hover)]:group-hover/item:opacity-100 [@media(hover:hover)]:focus-within:translate-x-0 [@media(hover:hover)]:focus-within:opacity-100',
          busy && 'pointer-events-none opacity-60',
        )}
      >
        {list === 'watchlist' ? (
          <>
            <Quick label="Mark as watched" onClick={markWatched}>
              <Eye />
            </Quick>
            <Quick label="Remove from watchlist" onClick={removeFromWatchlist} danger>
              <BookmarkMinus />
            </Quick>
          </>
        ) : (
          <>
            <Quick label={me.recommend === 'UP' ? 'Remove your 👍' : 'Recommend'} onClick={() => verdict('UP')} active={me.recommend === 'UP'}>
              <ThumbsUp />
            </Quick>
            <Quick label={me.recommend === 'DOWN' ? 'Remove your 👎' : 'Not for me'} onClick={() => verdict('DOWN')} active={me.recommend === 'DOWN'} cool>
              <ThumbsDown />
            </Quick>
            <Quick label="Remove from watched (clears your 👍/👎)" onClick={unwatch} danger>
              <EyeOff />
            </Quick>
          </>
        )}
      </div>
    </div>
  )
}

function Quick({
  label,
  onClick,
  children,
  active,
  danger,
  cool,
}: {
  label: string
  onClick: () => void
  children: ReactNode
  active?: boolean
  danger?: boolean
  cool?: boolean
}) {
  return (
    <Tooltip content={label} side="right">
      <motion.button
        type="button"
        whileTap={{ scale: 0.85 }}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          onClick()
        }}
        aria-label={label}
        aria-pressed={active}
        className={cn(
          'grid size-9 place-items-center rounded-full border backdrop-blur-md transition-colors [&_svg]:size-4',
          active
            ? cool
              ? 'border-cool/60 bg-cool/25 text-cool [&_svg]:fill-current'
              : 'border-accent/60 bg-accent/25 text-accent [&_svg]:fill-current'
            : 'border-white/15 bg-black/55 text-fg hover:bg-black/75',
          danger && 'hover:border-danger/60 hover:text-danger',
        )}
      >
        {children}
      </motion.button>
    </Tooltip>
  )
}

function Verdict({ value }: { value: MyStatus['recommend'] }) {
  if (value === 'UP') return <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-accent"><ThumbsUp className="size-3 fill-current" /> You recommend it</p>
  if (value === 'DOWN') return <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-cool"><ThumbsDown className="size-3 fill-current" /> Not for you</p>
  return <p className="mt-1 text-xs text-subtle">No verdict yet</p>
}
