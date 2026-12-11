import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import { backdropUrl, youtubeEmbedUrl } from '../../../lib/images'
import { getLenis } from '../../../lib/lenis'
import { ease } from '../../../theme/motion'
import type { Movie } from '../../../types/api'

type TheatreModeProps = {
  open: boolean
  movie: Movie
  tint: string
  onClose: () => void
}

/**
 * The lights go down: the page fades to black, a projector beam opens, and the screen swings
 * into place above a row of seats before the trailer starts.
 */
export function TheatreMode({ open, movie, tint, onClose }: TheatreModeProps) {
  return createPortal(
    <AnimatePresence>{open && movie.trailer && <Theatre movie={movie} tint={tint} onClose={onClose} />}</AnimatePresence>,
    document.body,
  )
}

function Theatre({ movie, tint, onClose }: Omit<TheatreModeProps, 'open'>) {
  const [ready, setReady] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    getLenis()?.stop()
    const overflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = overflow
      getLenis()?.start()
      previous?.focus?.()
    }
  }, [])

  const backdrop = backdropUrl(movie.backdropPath, 'w780')

  return (
    <motion.div
      role="dialog"
      aria-modal
      aria-label={`${movie.title} trailer`}
      className="fixed inset-0 z-80 overflow-hidden bg-black"
      style={{ '--tint': tint } as CSSProperties}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.5, ease: ease.smooth } }}
      transition={{ duration: 0.6, ease: ease.out }}
      onClick={onClose}
    >
      {/* Ambient light spilling off the screen */}
      {backdrop && (
        <motion.img
          src={backdrop}
          alt=""
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[42%] w-[110vw] max-w-none -translate-x-1/2 -translate-y-1/2 blur-[100px] saturate-150"
          initial={{ opacity: 0 }}
          animate={{ opacity: ready ? 0.45 : 0.15 }}
          transition={{ duration: 1.6 }}
        />
      )}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgb(var(--tint)/0.18),transparent_65%)]" />

      {/* Projector beam from the back of the room */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -top-[10%] left-1/2 h-[70%] w-[160vw] -translate-x-1/2"
        style={{
          background: 'conic-gradient(from 180deg at 50% 0%, transparent 160deg, rgb(255 244 214 / 0.10) 175deg, rgb(255 244 214 / 0.16) 180deg, rgb(255 244 214 / 0.10) 185deg, transparent 200deg)',
          maskImage: 'linear-gradient(to bottom, black 20%, transparent)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 20%, transparent)',
          transformOrigin: '50% 0%',
        }}
        initial={{ opacity: 0, scaleX: 0.2 }}
        animate={{ opacity: 1, scaleX: 1 }}
        transition={{ duration: 1.2, delay: 0.2, ease: ease.cinematic }}
      />
      <div aria-hidden className="film-grain pointer-events-none absolute inset-0 opacity-[0.07]" />

      {/* The screen */}
      <div className="absolute inset-0 grid place-items-center px-4 pb-24 pt-16 sm:px-10" style={{ perspective: 1600 }}>
        <motion.div
          onClick={(e) => e.stopPropagation()}
          className="relative aspect-video w-full max-w-6xl overflow-hidden rounded-xl bg-black shadow-[0_0_120px_-10px_rgb(var(--tint)/0.55),0_40px_120px_rgb(0_0_0/0.9)] ring-1 ring-white/10"
          style={{ transformOrigin: '50% 100%' }}
          initial={{ rotateX: 28, y: 120, scale: 0.82, opacity: 0 }}
          animate={{ rotateX: 0, y: 0, scale: 1, opacity: 1 }}
          exit={{ rotateX: 12, y: 60, scale: 0.9, opacity: 0, transition: { duration: 0.45, ease: ease.smooth } }}
          transition={{ duration: 1.1, delay: 0.15, ease: ease.cinematic }}
          onAnimationComplete={() => setReady(true)}
        >
          {ready ? (
            <iframe
              src={youtubeEmbedUrl(movie.trailer!.key, true)}
              title={`${movie.title} trailer`}
              className="absolute inset-0 size-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
            />
          ) : (
            <div className="absolute inset-0 grid place-items-center">
              <span className="size-8 animate-spin rounded-full border-2 border-white/15 border-t-accent" />
            </div>
          )}
        </motion.div>
      </div>

      <Seats />

      <motion.p
        className="pointer-events-none absolute left-1/2 top-5 -translate-x-1/2 text-[11px] font-medium uppercase tracking-[0.35em] text-white/40"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.8 }}
      >
        Now showing · {movie.title}
      </motion.p>

      <motion.button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label="Close trailer"
        className="absolute right-4 top-4 grid size-11 place-items-center rounded-full border border-white/15 bg-white/5 text-white/80 backdrop-blur-md transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:right-6 sm:top-6"
        initial={{ opacity: 0, rotate: -90 }}
        animate={{ opacity: 1, rotate: 0 }}
        transition={{ delay: 0.4, duration: 0.6, ease: ease.cinematic }}
      >
        <X className="size-5" />
      </motion.button>
      <p className="pointer-events-none absolute bottom-3 left-1/2 hidden -translate-x-1/2 text-[11px] text-white/30 sm:block">Press Esc to leave the theatre</p>
    </motion.div>
  )
}

/** Silhouettes of the row in front of you. */
function Seats() {
  const seats = 14
  return (
    <motion.svg
      aria-hidden
      viewBox={`0 0 ${seats * 100} 120`}
      preserveAspectRatio="xMidYMax slice"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[14vh] min-h-16 w-full"
      initial={{ y: 60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 60, opacity: 0 }}
      transition={{ duration: 1, delay: 0.3, ease: ease.cinematic }}
    >
      <defs>
        <linearGradient id="seat-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d0d12" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
      </defs>
      {Array.from({ length: seats }, (_, i) => (
        <g key={i} fill="url(#seat-fade)">
          <rect x={i * 100 + 8} y={30 + (i % 3) * 4} width={84} height={120} rx={26} />
          <rect x={i * 100 + 2} y={70} width={10} height={60} rx={5} />
        </g>
      ))}
      <rect x="0" y="100" width={seats * 100} height="20" fill="#000" />
    </motion.svg>
  )
}
