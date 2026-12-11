import { useEffect, useRef, useState } from 'react'
import { DropdownMenu } from 'radix-ui'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown, Link2, MoreHorizontal, Pencil, Reply, Trash2, UserRound } from 'lucide-react'
import { toast } from 'sonner'
import { useActionGate } from '../../../hooks/useActionGate'
import { flattenComments, useDeleteComment, useLikeComment, useReplies } from '../../../hooks/useComments'
import { cn } from '../../../lib/cn'
import { getErrorMessage, isEmailNotVerifiedError } from '../../../lib/errors'
import { scrollToElement } from '../../../lib/lenis'
import { fullDate, timeAgo } from '../../../lib/time'
import { ease } from '../../../theme/motion'
import type { Comment } from '../../../types/api'
import { Avatar, ConfirmDialog, Spinner } from '../../ui'
import { CommentBody } from './CommentBody'
import { Composer } from './Composer'
import { LikeButton } from './LikeButton'

type CommentItemProps = {
  comment: Comment
  movieId: string
  /** On a reply: asks the thread's root to open its reply box aimed at this reply. */
  onReplyTo?: (target: Comment) => void
  /** Scroll to this comment and make it glow (shared links). */
  highlight?: boolean
  /** Open the thread and highlight this reply. */
  highlightReplyId?: string | null
}

/** One comment. Top-level comments also own their reply box and thread. */
export function CommentItem({ comment, movieId, onReplyTo, highlight, highlightReplyId }: CommentItemProps) {
  const isRoot = !comment.parentId
  const ref = useRef<HTMLElement>(null)
  const { gate, user, isAdmin, prompt } = useActionGate()
  const like = useLikeComment()
  const remove = useDeleteComment(movieId)
  const [editing, setEditing] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [replyTarget, setReplyTarget] = useState<Comment | null>(null)
  const [expanded, setExpanded] = useState(!!highlightReplyId)

  const mine = !!user && user.id === comment.author?.id
  const canEdit = mine && !comment.deleted
  const canDelete = (mine || isAdmin) && !comment.deleted

  useEffect(() => {
    if (!highlight) return
    const t = window.setTimeout(() => ref.current && scrollToElement(ref.current), 500)
    return () => window.clearTimeout(t)
  }, [highlight])

  const startReply = (target: Comment) => {
    if (!gate('Join the conversation and reply to other members.')) return
    if (isRoot) setReplyTarget(target)
    else onReplyTo?.(target)
  }

  const toggleLike = () => {
    if (!gate('Like the comments you agree with.')) return
    like.mutate(
      { id: comment.id, liked: !comment.likedByMe },
      { onError: (err) => !isEmailNotVerifiedError(err) && toast.error(getErrorMessage(err)) },
    )
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/comments/${comment.id}`)
      toast.success('Link copied')
    } catch {
      toast.error('Couldn’t copy the link')
    }
  }

  const mention = replyTarget && replyTarget.id !== comment.id && replyTarget.author?.name ? `@${replyTarget.author.name} ` : ''

  return (
    <motion.article
      ref={ref}
      id={`comment-${comment.id}`}
      layout="position"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20, transition: { duration: 0.3 } }}
      transition={{ duration: 0.6, ease: ease.cinematic }}
      className={cn('relative scroll-mt-32', isRoot ? 'py-7' : 'py-4')}
    >
      {highlight && <HighlightGlow />}

      <div className="relative flex gap-3 sm:gap-4">
        <AuthorAvatar comment={comment} small={!isRoot} />
        <div className="min-w-0 flex-1">
          <header className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
            <span className={cn('font-medium', comment.deleted ? 'italic text-subtle' : !comment.author && 'text-muted')}>
              {comment.deleted ? '[deleted]' : (comment.author?.name ?? 'Anonymous')}
            </span>
            {mine && !comment.deleted && <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent">You</span>}
            <span aria-hidden className="text-subtle">·</span>
            <time dateTime={comment.createdAt} title={fullDate(comment.createdAt)} className="text-xs text-subtle">
              {timeAgo(comment.createdAt)}
            </time>
            {comment.edited && !comment.deleted && (
              <span className="text-xs text-subtle" title={`Edited ${fullDate(comment.updatedAt)}`}>
                (edited)
              </span>
            )}
          </header>

          {comment.deleted ? (
            <p className="mt-2 text-[15px] italic text-subtle">This comment was deleted.</p>
          ) : editing ? (
            <div className="mt-3">
              <Composer
                movieId={movieId}
                mode="edit"
                targetId={comment.id}
                initialText={comment.text ?? ''}
                initialSpoiler={comment.isSpoiler}
                autoFocus
                onDone={() => setEditing(false)}
                onCancel={() => setEditing(false)}
              />
            </div>
          ) : (
            <CommentBody text={comment.text ?? ''} isSpoiler={comment.isSpoiler} />
          )}

          {!comment.deleted && !editing && (
            <div className="-ml-2.5 mt-2 flex items-center gap-1">
              <LikeButton liked={comment.likedByMe} count={comment.likes} onToggle={toggleLike} />
              <button
                type="button"
                onClick={() => startReply(comment)}
                className="inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium text-subtle transition-colors hover:bg-white/5 hover:text-fg"
              >
                <Reply className="size-4" /> Reply
              </button>
              <CommentMenu
                canEdit={canEdit}
                canDelete={canDelete}
                onCopy={() => void copyLink()}
                onEdit={() => gate('Edit your comments.') && setEditing(true)}
                onDelete={() => setConfirming(true)}
              />
            </div>
          )}

          {isRoot && (
            <AnimatePresence initial={false}>
              {replyTarget && (
                <motion.div
                  key="reply-box"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.4, ease: ease.out }}
                  className="overflow-hidden"
                >
                  <div className="pt-4">
                    <Composer
                      key={replyTarget.id}
                      movieId={movieId}
                      mode="reply"
                      targetId={replyTarget.id}
                      initialText={mention}
                      placeholder={`Reply to ${replyTarget.author?.name ?? 'this comment'}…`}
                      autoFocus
                      onDone={() => {
                        setReplyTarget(null)
                        setExpanded(true)
                      }}
                      onCancel={() => setReplyTarget(null)}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          )}

          {isRoot && comment.replyCount > 0 && (
            <ThreadToggle count={comment.replyCount} expanded={expanded} onClick={() => setExpanded((e) => !e)} />
          )}
          {isRoot && (
            <AnimatePresence initial={false}>
              {expanded && comment.replyCount > 0 && (
                <motion.div
                  key="thread"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.5, ease: ease.cinematic }}
                  className="overflow-hidden"
                >
                  <Thread rootId={comment.id} movieId={movieId} onReplyTo={startReply} highlightReplyId={highlightReplyId} />
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={mine ? 'Delete your comment?' : 'Delete this comment?'}
        description={
          comment.replyCount > 0
            ? 'It has replies, so it will stay in the thread as “[deleted]” and the replies will remain.'
            : 'This can’t be undone.'
        }
        confirmLabel="Delete"
        tone="danger"
        onConfirm={async () => {
          try {
            await remove.mutateAsync(comment)
            toast.success('Comment deleted')
          } catch (err) {
            toast.error(getErrorMessage(err))
          }
        }}
      />
      {prompt}
    </motion.article>
  )
}

function AuthorAvatar({ comment, small }: { comment: Comment; small: boolean }) {
  const size = small ? 'size-8' : 'size-10'
  if (comment.deleted || !comment.author) {
    return (
      <span aria-hidden className={cn('grid shrink-0 place-items-center rounded-full border border-dashed border-line-strong text-subtle', size)}>
        <UserRound className="size-4" />
      </span>
    )
  }
  return <Avatar user={{ id: comment.author.id, name: comment.author.name, email: '' }} className={size} />
}

/** A soft gold glow that pulses a few times around a comment opened from a shared link. */
function HighlightGlow() {
  return (
    <motion.span
      aria-hidden
      className="pointer-events-none absolute -inset-x-4 inset-y-1 rounded-3xl border border-accent/40 bg-accent/[0.06] sm:-inset-x-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 1, 0.5, 1, 0.5, 1, 0.6], boxShadow: ['0 0 0 0 rgb(242 181 68 / 0)', '0 0 40px 0 rgb(242 181 68 / 0.25)', '0 0 0 0 rgb(242 181 68 / 0)'] }}
      transition={{ duration: 3, delay: 0.6, ease: 'easeInOut' }}
    />
  )
}

function ThreadToggle({ count, expanded, onClick }: { count: number; expanded: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={expanded}
      className="group mt-3 inline-flex items-center gap-3 text-sm font-medium text-accent"
    >
      <span className="h-px w-8 bg-accent/50 transition-all duration-500 group-hover:w-12" />
      {expanded ? 'Hide replies' : `View ${count} ${count === 1 ? 'reply' : 'replies'}`}
      <ChevronDown className={cn('size-4 transition-transform duration-300', expanded && 'rotate-180')} />
    </button>
  )
}

/** Replies to a top-level comment, oldest first, on a gold thread line. */
function Thread({
  rootId,
  movieId,
  onReplyTo,
  highlightReplyId,
}: {
  rootId: string
  movieId: string
  onReplyTo: (target: Comment) => void
  highlightReplyId?: string | null
}) {
  const { data, isPending, isError, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = useReplies(rootId, true)
  const replies = flattenComments(data)

  return (
    <div className="relative mt-3 pl-5 sm:pl-7">
      <span aria-hidden className="absolute bottom-4 left-0 top-2 w-px bg-gradient-to-b from-accent/40 via-line to-transparent" />
      {isPending ? (
        <div className="flex items-center gap-2 py-4 text-sm text-subtle">
          <Spinner className="size-4" /> Loading replies…
        </div>
      ) : isError ? (
        <button type="button" onClick={() => void refetch()} className="py-4 text-sm text-danger underline-offset-4 hover:underline">
          Couldn’t load replies. Try again
        </button>
      ) : (
        <>
          <AnimatePresence initial={false}>
            {replies.map((r) => (
              <CommentItem key={r.id} comment={r} movieId={movieId} onReplyTo={onReplyTo} highlight={r.id === highlightReplyId} />
            ))}
          </AnimatePresence>
          {hasNextPage && (
            <button
              type="button"
              onClick={() => void fetchNextPage()}
              disabled={isFetchingNextPage}
              className="mt-1 inline-flex items-center gap-2 py-2 text-sm font-medium text-accent"
            >
              {isFetchingNextPage && <Spinner className="size-4" />} More replies
            </button>
          )}
        </>
      )}
    </div>
  )
}

const menuItem =
  'flex cursor-pointer select-none items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-fg/90 outline-none data-[highlighted]:bg-white/[0.07] [&_svg]:size-4 [&_svg]:text-subtle'

function CommentMenu({
  canEdit,
  canDelete,
  onCopy,
  onEdit,
  onDelete,
}: {
  canEdit: boolean
  canDelete: boolean
  onCopy: () => void
  onEdit: () => void
  onDelete: () => void
}) {
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          aria-label="More actions"
          className="grid size-8 place-items-center rounded-full text-subtle transition-colors hover:bg-white/5 hover:text-fg data-[state=open]:bg-white/5 data-[state=open]:text-fg"
        >
          <MoreHorizontal className="size-4" />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={6}
          className="glass-strong z-50 w-48 origin-[var(--radix-dropdown-menu-content-transform-origin)] rounded-2xl p-1.5 shadow-panel"
        >
          <DropdownMenu.Item className={menuItem} onSelect={onCopy}>
            <Link2 /> Copy link
          </DropdownMenu.Item>
          {canEdit && (
            <DropdownMenu.Item className={menuItem} onSelect={onEdit}>
              <Pencil /> Edit
            </DropdownMenu.Item>
          )}
          {canDelete && (
            <>
              <DropdownMenu.Separator className="my-1 h-px bg-line" />
              <DropdownMenu.Item className={cn(menuItem, 'text-danger [&_svg]:text-danger')} onSelect={onDelete}>
                <Trash2 /> Delete
              </DropdownMenu.Item>
            </>
          )}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
