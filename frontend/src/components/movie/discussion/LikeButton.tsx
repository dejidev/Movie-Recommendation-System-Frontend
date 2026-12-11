import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Heart } from 'lucide-react'
import { cn } from '../../../lib/cn'

/** Heart that pops and throws a ring of sparks when liked; the count rolls to its new value. */
export function LikeButton({ liked, count, onToggle, disabled }: { liked: boolean; count: number; onToggle: () => void; disabled?: boolean }) {
  const [pops, setPops] = useState(0)
  return (
    <button
      type="button"
      onClick={() => {
        if (!liked) setPops((p) => p + 1)
        onToggle()
      }}
      disabled={disabled}
      aria-pressed={liked}
      aria-label={liked ? `Unlike (${count} likes)` : `Like (${count} likes)`}
      className={cn(
        'group relative inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium transition-colors',
        liked ? 'text-rose-400' : 'text-subtle hover:bg-white/5 hover:text-fg',
      )}
    >
      <span className="relative grid">
        <motion.span key={`${liked}-${pops}`} initial={liked ? { scale: 0.4 } : false} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 600, damping: 12 }} className="grid">
          <Heart className={cn('size-4 transition-colors', liked && 'fill-current')} />
        </motion.span>
        {pops > 0 && liked && <Sparks key={pops} />}
      </span>
      <span className="relative h-4 min-w-[1ch] overflow-hidden tabular-nums">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={count}
            className="block"
            initial={{ y: liked ? 12 : -12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: liked ? -12 : 12, opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {count > 0 ? count.toLocaleString() : ''}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  )
}

function Sparks() {
  return (
    <span aria-hidden className="pointer-events-none absolute left-1/2 top-1/2">
      <motion.span
        className="absolute -left-3 -top-3 size-6 rounded-full border-2 border-rose-400"
        initial={{ scale: 0.2, opacity: 1 }}
        animate={{ scale: 1.6, opacity: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      />
      {Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2
        return (
          <motion.span
            key={i}
            className={cn('absolute -left-[3px] -top-[3px] size-1.5 rounded-full', i % 2 ? 'bg-accent' : 'bg-rose-400')}
            initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
            animate={{ x: Math.cos(a) * 18, y: Math.sin(a) * 18, scale: 0, opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          />
        )
      })}
    </span>
  )
}
