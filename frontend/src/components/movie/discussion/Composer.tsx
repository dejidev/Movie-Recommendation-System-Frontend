import { useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { EyeOff, Send } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '../../../auth/useAuth'
import { useEditComment, usePostComment } from '../../../hooks/useComments'
import { cn } from '../../../lib/cn'
import { getErrorMessage, getFieldErrors, getStatus, isEmailNotVerifiedError } from '../../../lib/errors'
import { ease } from '../../../theme/motion'
import { Avatar, Button } from '../../ui'

export const MAX_COMMENT = 2000

type ComposerProps = {
  movieId: string
  mode: 'new' | 'reply' | 'edit'
  /** Reply target (any comment in the thread) when mode is "reply"; the comment's id when "edit". */
  targetId?: string
  initialText?: string
  initialSpoiler?: boolean
  placeholder?: string
  autoFocus?: boolean
  onDone?: () => void
  onCancel?: () => void
}

/**
 * Write, reply or edit. A quiet one-liner until focused, then it opens into a toolbar with a
 * spoiler switch, a character ring and the send button. Ctrl/⌘ + Enter sends.
 */
export function Composer({
  movieId,
  mode,
  targetId,
  initialText = '',
  initialSpoiler = false,
  placeholder = 'Share your thoughts…',
  autoFocus,
  onDone,
  onCancel,
}: ComposerProps) {
  const { user } = useAuth()
  const post = usePostComment(movieId)
  const edit = useEditComment()
  const [text, setText] = useState(initialText)
  const [spoiler, setSpoiler] = useState(initialSpoiler)
  const [focused, setFocused] = useState(!!autoFocus)
  const [error, setError] = useState<string | null>(null)
  const ref = useRef<HTMLTextAreaElement>(null)
  const id = useId()

  const pending = post.isPending || edit.isPending
  const trimmed = text.trim()
  const open = focused || mode !== 'new' || text.length > 0
  const unchanged = mode === 'edit' && trimmed === initialText.trim() && spoiler === initialSpoiler

  const grow = (el: HTMLTextAreaElement) => {
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 360)}px`
  }

  async function submit(e?: FormEvent) {
    e?.preventDefault()
    if (!trimmed || pending || unchanged) return
    setError(null)
    try {
      if (mode === 'edit') {
        await edit.mutateAsync({ id: targetId!, text: trimmed, isSpoiler: spoiler })
        toast.success('Comment updated')
      } else {
        await post.mutateAsync({ text: trimmed, isSpoiler: spoiler, parentId: mode === 'reply' ? targetId : undefined })
        toast.success(mode === 'reply' ? 'Reply posted' : 'Comment posted')
        setText('')
        setSpoiler(false)
        setFocused(false)
        if (ref.current) ref.current.style.height = ''
        ref.current?.blur()
      }
      onDone?.()
    } catch (err) {
      if (isEmailNotVerifiedError(err)) return
      const fields = getFieldErrors(err)
      const message = fields.text ?? getErrorMessage(err)
      if (getStatus(err) === 429) toast.error('You’re commenting very quickly. Take a breather and try again in a minute.')
      else setError(message)
    }
  }

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) void submit()
    if (e.key === 'Escape' && onCancel) onCancel()
  }

  return (
    <form onSubmit={submit} className="flex gap-3 sm:gap-4">
      {user && mode === 'new' && <Avatar user={user} className="mt-1 hidden size-10 sm:grid" />}
      <div className="min-w-0 flex-1">
      <div
        className={cn(
          'glass rounded-2xl transition-[border-color,box-shadow] duration-500',
          open && 'border-line-strong',
          focused && 'border-accent/40 shadow-[0_0_0_4px_rgb(242_181_68/0.08),0_20px_50px_-20px_rgb(242_181_68/0.25)]',
          error && 'border-danger/60',
        )}
      >
        <label htmlFor={id} className="sr-only">
          {mode === 'edit' ? 'Edit your comment' : mode === 'reply' ? 'Your reply' : 'Your comment'}
        </label>
        <textarea
          id={id}
          ref={(el) => {
            ref.current = el
            if (el && autoFocus && document.activeElement !== el && !el.dataset.focused) {
              el.dataset.focused = '1'
              el.focus()
              el.setSelectionRange(el.value.length, el.value.length)
              grow(el)
            }
          }}
          value={text}
          maxLength={MAX_COMMENT}
          rows={1}
          placeholder={placeholder}
          disabled={pending}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(e) => {
            setText(e.target.value)
            setError(null)
            grow(e.target)
          }}
          onKeyDown={onKeyDown}
          className="block max-h-[360px] min-h-[52px] w-full resize-none bg-transparent px-4 py-3.5 text-[15px] leading-relaxed text-fg outline-none placeholder:text-subtle"
        />

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: ease.out }}
              className="overflow-hidden"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-3 py-2.5">
                <SpoilerSwitch on={spoiler} onChange={setSpoiler} />
                <div className="ml-auto flex items-center gap-3">
                  <CharacterRing length={text.length} />
                  {onCancel && (
                    <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
                      Cancel
                    </Button>
                  )}
                  <Button type="submit" size="sm" loading={pending} disabled={!trimmed || unchanged}>
                    {mode === 'edit' ? 'Save' : mode === 'reply' ? 'Reply' : 'Post'}
                    {mode !== 'edit' && <Send />}
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <AnimatePresence>
        {error && (
          <motion.p
            role="alert"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden px-1 pt-2 text-xs text-danger"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
      </div>
    </form>
  )
}

function SpoilerSwitch({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      onMouseDown={(e) => e.preventDefault()}
      className={cn(
        'group inline-flex h-8 items-center gap-2 rounded-full border px-3 text-xs font-medium transition-colors',
        on ? 'border-warning/50 bg-warning/10 text-warning' : 'border-line text-muted hover:border-line-strong hover:text-fg',
      )}
    >
      <EyeOff className="size-3.5" />
      Spoiler
      <span className={cn('relative h-4 w-7 rounded-full transition-colors', on ? 'bg-warning/70' : 'bg-white/15')}>
        <motion.span
          className="absolute top-0.5 size-3 rounded-full bg-white shadow"
          animate={{ left: on ? 14 : 2 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      </span>
    </button>
  )
}

/** Fills as you type; shows what's left near the limit. */
function CharacterRing({ length }: { length: number }) {
  const r = 9
  const c = 2 * Math.PI * r
  const ratio = Math.min(length / MAX_COMMENT, 1)
  const left = MAX_COMMENT - length
  const color = ratio >= 1 ? 'var(--color-danger)' : ratio > 0.9 ? 'var(--color-warning)' : 'var(--color-accent)'
  if (length === 0) return null
  return (
    <span className="flex items-center gap-1.5" aria-label={`${left} characters left`}>
      {left <= 200 && <span className="text-xs tabular-nums" style={{ color }}>{left}</span>}
      <svg viewBox="0 0 24 24" className="size-6 -rotate-90">
        <circle cx="12" cy="12" r={r} fill="none" stroke="rgb(255 255 255 / 0.1)" strokeWidth="2.5" />
        <circle
          cx="12"
          cy="12"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - ratio)}
          className="transition-[stroke-dashoffset,stroke] duration-200"
        />
      </svg>
    </span>
  )
}
