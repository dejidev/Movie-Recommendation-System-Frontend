import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Play } from 'lucide-react'
import { posterUrl } from '../../../lib/images'
import { scrollToTop } from '../../../lib/lenis'
import { ease } from '../../../theme/motion'
import type { Movie } from '../../../types/api'
import { Tooltip } from '../../ui'
import { MyActions } from './MyActions'

type ActionDockProps = {
  visible: boolean
  movie: Movie
  routeId: string
  onPlayTrailer: () => void
}

/** Once the hero is out of sight, the film's actions follow you in a small floating dock. */
export function ActionDock({ visible, movie, routeId, onPlayTrailer }: ActionDockProps) {
  const poster = posterUrl(movie.posterPath, 'w92')
  // Portalled: page wrappers keep a filter/transform, which would pin "fixed" to them instead of the viewport.
  return createPortal(
    <AnimatePresence>
      {visible && (
        <motion.div
          className="glass-strong fixed inset-x-3 bottom-3 z-40 flex items-center gap-3 rounded-full p-1.5 pr-2 shadow-panel sm:inset-x-auto sm:bottom-6 sm:right-6"
          initial={{ y: 100, opacity: 0, scale: 0.9 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 100, opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.6, ease: ease.cinematic }}
        >
          <button
            type="button"
            onClick={() => scrollToTop()}
            className="flex min-w-0 items-center gap-3 rounded-full pr-1 text-left"
            aria-label={`Back to the top of ${movie.title}`}
          >
            {poster ? (
              <img src={poster} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover ring-1 ring-white/10" />
            ) : (
              <span className="size-11 shrink-0 rounded-full bg-surface-3" />
            )}
            <span className="hidden max-w-40 truncate text-sm font-medium md:block">{movie.title}</span>
          </button>
          <span className="ml-auto flex items-center gap-1.5">
            {movie.trailer && (
              <Tooltip content="Play trailer">
                <button
                  type="button"
                  onClick={onPlayTrailer}
                  aria-label="Play trailer"
                  className="grid size-11 place-items-center rounded-full bg-accent text-accent-ink shadow-glow transition-transform hover:scale-105"
                >
                  <Play className="size-4 translate-x-px fill-current" />
                </button>
              </Tooltip>
            )}
            <MyActions movie={movie} routeId={routeId} variant="compact" className="flex-nowrap gap-1.5" />
          </span>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
