import { useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Link2, MailCheck, MessagesSquare } from 'lucide-react'
import { useAuth } from '../../../auth/useAuth'
import { flattenComments, useComment, useMovieComments } from '../../../hooks/useComments'
import { toast } from 'sonner'
import { authApi } from '../../../api/auth'
import { getErrorMessage } from '../../../lib/errors'
import { ease } from '../../../theme/motion'
import type { CommentSort } from '../../../types/api'
import { CountUp } from '../../motion'
import { Button, ErrorState, Segmented, Skeleton } from '../../ui'
import { SectionHeading } from '../detail/SectionHeading'
import { CommentItem } from './CommentItem'
import { Composer } from './Composer'

const SORTS: { value: CommentSort; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'top', label: 'Top' },
]

type DiscussionProps = {
  movieId: string
  title: string
  /** From a shared link: the thread to pin and glow, and optionally the reply inside it. */
  linkedId?: string | null
  linkedReplyId?: string | null
}

/** The film's discussion: write, sort, read threads, and pinned shared comments. */
export function Discussion({ movieId, title, linkedId, linkedReplyId }: DiscussionProps) {
  const [sort, setSort] = useState<CommentSort>('newest')
  const { data, isPending, isError, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = useMovieComments(movieId, sort)
  const linked = useComment(linkedId ?? null)
  const comments = flattenComments(data).filter((c) => c.id !== linkedId)
  const total = data?.pages[0]?.pagination.total ?? 0
  const shown = flattenComments(data).length

  return (
    <section id="discussion" className="scroll-mt-28">
      <SectionHeading
        eyebrow="Discussion"
        title="Talk about it"
        aside={<Segmented value={sort} onChange={setSort} options={SORTS} label="Sort comments" layoutId="comment-sort" />}
      />

      <p className="-mt-4 mb-8 flex items-center gap-2 text-sm text-muted">
        <MessagesSquare className="size-4 text-accent" />
        {data ? (
          <>
            <CountUp value={total} className="font-medium text-fg" /> {total === 1 ? 'comment' : 'comments'} on {title}
          </>
        ) : (
          'Loading the conversation…'
        )}
      </p>

      <TopComposer movieId={movieId} />

      {linkedId && (
        <div className="mt-10">
          {linked.isPending ? (
            <Skeleton className="h-32 rounded-3xl" />
          ) : linked.isError || !linked.data ? (
            <p className="glass rounded-2xl px-5 py-4 text-sm text-muted">The comment you followed a link to has been removed.</p>
          ) : (
            <div>
              <p className="mb-1 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.25em] text-accent">
                <Link2 className="size-3.5" /> Shared with you
              </p>
              <CommentItem
                comment={linked.data}
                movieId={movieId}
                highlight={!linkedReplyId}
                highlightReplyId={linkedReplyId}
              />
            </div>
          )}
        </div>
      )}

      <div className="mt-6">
        {isPending ? (
          <ListSkeleton />
        ) : isError ? (
          <ErrorState title="Couldn’t load the discussion" description="Please try again in a moment." onRetry={() => void refetch()} />
        ) : comments.length === 0 && !linked.data ? (
          <EmptyDiscussion />
        ) : (
          <motion.div key={sort} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} className="divide-y divide-line">
            <AnimatePresence initial={false}>
              {comments.map((c) => (
                <CommentItem key={c.id} comment={c} movieId={movieId} />
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {hasNextPage && (
          <div className="mt-8 flex justify-center">
            <Button variant="secondary" onClick={() => void fetchNextPage()} loading={isFetchingNextPage}>
              Load more comments
              <span className="text-subtle">({Math.max(0, total - shown)} more)</span>
            </Button>
          </div>
        )}
      </div>
    </section>
  )
}

/** Composer for members; an invitation for guests; a nudge for unverified accounts. */
function TopComposer({ movieId }: { movieId: string }) {
  const { user, isVerified, status } = useAuth()
  const { pathname } = useLocation()
  const next = encodeURIComponent(`${pathname}#discussion`)

  if (status === 'loading') return <Skeleton className="h-14 rounded-2xl" />

  if (!user) {
    return (
      <Invite
        icon={<MessagesSquare />}
        title="Join the conversation"
        body="Log in to comment, reply and like. Reading is open to everyone."
        actions={
          <>
            <Button asChild size="sm">
              <Link to={`/login?next=${next}`}>Log in</Link>
            </Button>
            <Button asChild size="sm" variant="secondary">
              <Link to={`/register?next=${next}`}>Create account</Link>
            </Button>
          </>
        }
      />
    )
  }

  if (!isVerified) {
    return (
      <Invite
        icon={<MailCheck />}
        title="Verify your email to comment"
        body="We sent a link when you signed up. Once you’ve confirmed, you can join in."
        actions={
          <ResendButton />
        }
      />
    )
  }

  return <Composer movieId={movieId} mode="new" />
}

function ResendButton() {
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle')
  return (
    <Button
      size="sm"
      variant="secondary"
      loading={state === 'sending'}
      disabled={state === 'sent'}
      onClick={async () => {
        setState('sending')
        try {
          await authApi.resendVerification()
          setState('sent')
          toast.success('Verification email sent. Check your inbox.')
        } catch (err) {
          setState('idle')
          toast.error(getErrorMessage(err))
        }
      }}
    >
      {state === 'sent' ? 'Email sent' : 'Resend link'}
    </Button>
  )
}

function Invite({ icon, title, body, actions }: { icon: ReactNode; title: string; body: string; actions: ReactNode }) {
  return (
    <div className="glass relative flex flex-col gap-5 overflow-hidden rounded-3xl p-6 sm:flex-row sm:items-center sm:p-7">
      <div className="pointer-events-none absolute -left-10 -top-16 size-48 rounded-full bg-[rgb(var(--tint,242_181_68)/0.12)] blur-3xl" />
      <span className="relative grid size-12 shrink-0 place-items-center rounded-2xl border border-line bg-white/5 text-accent [&_svg]:size-5">{icon}</span>
      <div className="relative min-w-0 flex-1">
        <p className="font-display text-lg font-semibold">{title}</p>
        <p className="mt-1 text-sm text-muted">{body}</p>
      </div>
      <div className="relative flex gap-2">{actions}</div>
    </div>
  )
}

function EmptyDiscussion() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, ease: ease.cinematic }}
      className="flex flex-col items-center py-16 text-center"
    >
      <div className="relative grid size-20 place-items-center">
        <span className="absolute inset-0 animate-pulse-ring rounded-full border border-accent/30 motion-reduce:hidden" />
        <span className="grid size-16 place-items-center rounded-full border border-line bg-white/5 text-accent">
          <MessagesSquare className="size-7" />
        </span>
      </div>
      <p className="mt-6 font-display text-xl font-semibold">No comments yet</p>
      <p className="mt-2 max-w-sm text-sm text-muted">Be the first to say what you thought. Mark it as a spoiler if it gives anything away.</p>
    </motion.div>
  )
}

function ListSkeleton() {
  return (
    <div className="space-y-8 py-4" aria-label="Loading comments">
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="flex gap-4">
          <Skeleton className="size-10 rounded-full" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-4 w-full max-w-xl" />
            <Skeleton className="h-4 w-2/3 max-w-md" />
          </div>
        </div>
      ))}
    </div>
  )
}
