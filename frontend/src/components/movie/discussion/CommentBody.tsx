import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { EyeOff } from 'lucide-react'
import { cn } from '../../../lib/cn'

const LONG = 600

/** Comment text. Spoilers sit under a blur until you choose to read them; long ones fold. */
export function CommentBody({ text, isSpoiler }: { text: string; isSpoiler: boolean }) {
  const [revealed, setRevealed] = useState(!isSpoiler)
  const [expanded, setExpanded] = useState(false)
  const long = text.length > LONG

  return (
    <div className="relative mt-2">
      <motion.p
        initial={false}
        animate={{ filter: revealed ? 'blur(0px)' : 'blur(7px)', opacity: revealed ? 1 : 0.6 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        aria-hidden={!revealed}
        className={cn(
          'whitespace-pre-wrap break-words text-[15px] leading-relaxed text-fg/90',
          !revealed && 'pointer-events-none select-none',
          long && !expanded && 'line-clamp-6',
        )}
      >
        {text}
      </motion.p>

      <AnimatePresence>
        {!revealed && (
          <motion.button
            type="button"
            onClick={() => setRevealed(true)}
            className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.05, transition: { duration: 0.4 } }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-warning/40 bg-bg/80 px-4 py-2 text-xs font-medium text-warning shadow-panel backdrop-blur-md transition-colors hover:bg-warning/10">
              <EyeOff className="size-3.5" /> Spoiler · tap to reveal
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {revealed && long && (
        <button type="button" onClick={() => setExpanded((e) => !e)} className="mt-1.5 text-sm font-medium text-accent underline-offset-4 hover:underline">
          {expanded ? 'Show less' : 'Read more'}
        </button>
      )}
    </div>
  )
}
