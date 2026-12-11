import { useState } from 'react'
import { motion } from 'motion/react'
import { Play } from 'lucide-react'
import { backdropUrl, youtubeThumbFallbackUrl, youtubeThumbUrl } from '../../../lib/images'
import { ease } from '../../../theme/motion'
import type { Movie } from '../../../types/api'
import { SectionHeading } from './SectionHeading'

/** A wide still from the trailer; pressing play opens the theatre. */
export function TrailerSection({ movie, onPlay }: { movie: Movie; onPlay: () => void }) {
  const key = movie.trailer!.key
  const [src, setSrc] = useState(youtubeThumbUrl(key))
  const [loaded, setLoaded] = useState(false)
  const fallbackBackdrop = backdropUrl(movie.backdropPath, 'w1280')

  return (
    <section>
      <SectionHeading eyebrow="Official trailer" title="Watch the trailer" />
      <motion.button
        type="button"
        onClick={onPlay}
        aria-label={`Play the ${movie.title} trailer`}
        className="group relative block aspect-video w-full overflow-hidden rounded-3xl border border-line bg-surface-2 text-left shadow-panel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        initial={{ opacity: 0, y: 40, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 1.1, ease: ease.cinematic }}
      >
        <img
          src={src}
          alt=""
          loading="lazy"
          onLoad={(e) => {
            // YouTube serves a 120px grey placeholder when there's no HD still.
            if (e.currentTarget.naturalWidth <= 120 && src !== youtubeThumbFallbackUrl(key)) setSrc(youtubeThumbFallbackUrl(key))
            else setLoaded(true)
          }}
          onError={() => (fallbackBackdrop && src !== fallbackBackdrop ? setSrc(fallbackBackdrop) : setLoaded(true))}
          className={`absolute inset-0 size-full object-cover transition duration-[1400ms] ease-[var(--ease-cinematic)] group-hover:scale-105 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/30 transition-opacity duration-500 group-hover:opacity-80" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,transparent_30%,rgb(0_0_0/0.5))]" />

        {/* Play button with breathing rings */}
        <span className="absolute left-1/2 top-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center">
          <span className="absolute size-20 animate-pulse-ring rounded-full border border-accent/60 sm:size-24 motion-reduce:hidden" />
          <span className="absolute size-20 animate-pulse-ring rounded-full border border-accent/40 [animation-delay:1.2s] sm:size-24 motion-reduce:hidden" />
          <span className="relative grid size-20 place-items-center rounded-full bg-accent text-accent-ink shadow-glow transition-transform duration-500 ease-[var(--ease-cinematic)] group-hover:scale-110 sm:size-24">
            <Play className="size-8 translate-x-0.5 fill-current sm:size-9" />
          </span>
        </span>

        <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-8">
          <span>
            <span className="block text-[11px] font-medium uppercase tracking-[0.3em] text-accent">Now playing</span>
            <span className="mt-2 block font-display text-xl font-semibold sm:text-3xl">{movie.title}</span>
          </span>
          <span className="hidden rounded-full border border-white/15 bg-black/40 px-3.5 py-1.5 text-xs text-white/70 backdrop-blur-md sm:block">
            Enter theatre mode
          </span>
        </span>
      </motion.button>
    </section>
  )
}
