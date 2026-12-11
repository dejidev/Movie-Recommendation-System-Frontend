import { useRef, useState, type CSSProperties, type RefObject } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'motion/react'
import { ChevronDown, Play, Star, ThumbsUp } from 'lucide-react'
import { cn } from '../../../lib/cn'
import { prefersReducedMotion } from '../../../lib/device'
import { backdropSrcSet, backdropUrl, posterUrl } from '../../../lib/images'
import { compactNumber, formatReleaseDate, formatRuntime, recommendPercent, releaseYear } from '../../../lib/movieFormat'
import { clearPosterOrigin, peekPosterOrigin } from '../../../lib/posterOrigin'
import { ease } from '../../../theme/motion'
import type { Movie } from '../../../types/api'
import { TextReveal, TiltCard } from '../../motion'
import { Button, Tooltip } from '../../ui'
import { PosterImage } from '../PosterImage'
import { FlyingPoster } from './FlyingPoster'
import { MyActions } from './MyActions'

type MovieHeroProps = {
  movie: Movie
  routeId: string
  tint: string
  onPlayTrailer: () => void
  heroRef: RefObject<HTMLElement | null>
}

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1, delay, ease: ease.cinematic },
})

/** Full-bleed opening shot: drifting backdrop, title, the numbers that matter, and what you can do. */
export function MovieHero({ movie, routeId, tint, onPlayTrailer, heroRef }: MovieHeroProps) {
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const backdropY = useTransform(scrollYProgress, [0, 1], ['0%', '22%'])
  const backdropScale = useTransform(scrollYProgress, [0, 1], [1, 1.08])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0])
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -80])

  const year = releaseYear(movie.releaseDate)
  const runtime = formatRuntime(movie.runtime)
  const released = formatReleaseDate(movie.releaseDate)
  const rated = movie.tmdbRating != null && movie.tmdbRating > 0 && (movie.tmdbVoteCount ?? 0) > 0
  const percent = recommendPercent(movie.stats)

  return (
    <section
      ref={heroRef}
      style={{ '--tint': tint } as CSSProperties}
      className="relative -mt-24 flex min-h-[100svh] items-end overflow-hidden"
    >
      <motion.div style={{ y: backdropY, scale: backdropScale }} className="absolute inset-0 origin-top">
        <Backdrop movie={movie} />
      </motion.div>

      {/* Light and shade */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_35%,rgb(var(--tint)/0.22),transparent_60%)] transition-[background] duration-1000" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-bg via-bg/70 to-bg/10" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg via-bg/40 to-bg/30" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-bg/80 to-transparent" />
      <div className="film-grain pointer-events-none absolute inset-0 opacity-[0.06]" />

      <motion.div
        style={{ opacity: contentOpacity, y: contentY }}
        className="relative mx-auto grid w-full max-w-7xl gap-10 px-5 pb-20 pt-32 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)] lg:items-end lg:gap-16 lg:pb-24"
      >
        <div className="min-w-0">
          {movie.genres.length > 0 && (
            <motion.ul {...rise(0.15)} className="mb-6 flex flex-wrap gap-2">
              {movie.genres.map((g) => (
                <li key={g}>
                  <Link
                    to={`/movies?genre=${encodeURIComponent(g)}`}
                    className="glass inline-flex h-8 items-center rounded-full px-3.5 text-[11px] font-medium uppercase tracking-[0.18em] text-fg/80 transition-colors hover:border-accent/40 hover:text-accent"
                  >
                    {g}
                  </Link>
                </li>
              ))}
            </motion.ul>
          )}

          <TextReveal
            as="h1"
            immediate
            delay={0.2}
            stagger={0.07}
            text={movie.title}
            className="text-balance font-display text-5xl font-semibold leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl xl:text-[5.5rem]"
          />

          <motion.div {...rise(0.5)} className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
            {rated && <ScoreDial value={movie.tmdbRating!} votes={movie.tmdbVoteCount!} />}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
              {year && (
                <Tooltip content={released ?? year}>
                  <span className="font-medium text-fg">{year}</span>
                </Tooltip>
              )}
              {runtime && (
                <>
                  <Dot />
                  <span>{runtime}</span>
                </>
              )}
              {percent !== null && (
                <>
                  <Dot />
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
                    <ThumbsUp className="size-3.5" />
                    {percent}% of the community recommend
                  </span>
                </>
              )}
            </div>
          </motion.div>

          {movie.overview && (
            <motion.div {...rise(0.65)}>
              <Overview text={movie.overview} />
            </motion.div>
          )}

          <motion.div {...rise(0.8)} className="mt-9 flex flex-wrap items-center gap-3">
            {movie.trailer && (
              <Button size="lg" magnetic onClick={onPlayTrailer} className="group">
                <span className="relative grid size-6 place-items-center rounded-full bg-accent-ink/15">
                  <Play className="size-3.5 translate-x-px fill-current" />
                </span>
                Play trailer
              </Button>
            )}
            <MyActions movie={movie} routeId={routeId} />
          </motion.div>
        </div>

        <HeroPoster movie={movie} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 1 }}
        className="pointer-events-none absolute inset-x-0 bottom-5 hidden justify-center text-subtle lg:flex"
        style={{ opacity: contentOpacity }}
      >
        <ChevronDown className="size-5 animate-bounce" />
      </motion.div>
    </section>
  )
}

function Dot() {
  return <span aria-hidden className="size-1 rounded-full bg-white/25" />
}

/** The backdrop sharpens in over a blurred tiny version, then drifts slowly. */
function Backdrop({ movie }: { movie: Movie }) {
  const [loaded, setLoaded] = useState(false)
  const full = backdropUrl(movie.backdropPath, 'w1280')
  const tiny = backdropUrl(movie.backdropPath, 'w300')

  if (!full) {
    // No backdrop: a heavily blurred, enlarged poster makes a moody wash instead.
    const poster = posterUrl(movie.posterPath, 'w500')
    return poster ? (
      <img src={poster} alt="" aria-hidden className="size-full scale-125 object-cover opacity-40 blur-3xl" />
    ) : (
      <div className="size-full bg-[radial-gradient(ellipse_at_70%_30%,rgb(var(--tint)/0.25),transparent_70%)]" />
    )
  }

  return (
    <div className="absolute inset-0 overflow-hidden">
      <img src={tiny!} alt="" aria-hidden className={cn('absolute inset-0 size-full scale-110 object-cover blur-2xl transition-opacity duration-1000', loaded && 'opacity-0')} />
      <img
        src={full}
        srcSet={backdropSrcSet(movie.backdropPath)}
        sizes="100vw"
        alt=""
        aria-hidden
        fetchPriority="high"
        onLoad={() => setLoaded(true)}
        className={cn(
          'absolute inset-0 size-full animate-kenburns object-cover object-[center_20%] transition-[opacity,filter] duration-[1600ms] ease-[var(--ease-cinematic)] motion-reduce:animate-none',
          loaded ? 'opacity-100 blur-0' : 'opacity-0 blur-lg',
        )}
      />
    </div>
  )
}

/** TMDB score as a ring that draws itself. */
function ScoreDial({ value, votes }: { value: number; votes: number }) {
  const r = 22
  const c = 2 * Math.PI * r
  const color = value >= 7 ? 'var(--color-success)' : value >= 5 ? 'var(--color-accent)' : 'var(--color-danger)'
  return (
    <div className="flex items-center gap-3" aria-label={`Rated ${value.toFixed(1)} out of 10 on TMDB from ${votes.toLocaleString()} votes`}>
      <div className="relative grid size-14 place-items-center">
        <svg viewBox="0 0 52 52" className="absolute inset-0 -rotate-90">
          <circle cx="26" cy="26" r={r} fill="rgb(0 0 0 / 0.45)" stroke="rgb(255 255 255 / 0.1)" strokeWidth="3" />
          <motion.circle
            cx="26"
            cy="26"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={c}
            initial={{ strokeDashoffset: c }}
            animate={{ strokeDashoffset: c * (1 - Math.min(value, 10) / 10) }}
            transition={{ duration: 1.6, delay: 0.7, ease: ease.cinematic }}
            style={{ filter: `drop-shadow(0 0 6px ${color})` }}
          />
        </svg>
        <span className="relative text-base font-semibold tabular-nums">{value.toFixed(1)}</span>
      </div>
      <div className="leading-tight">
        <p className="flex items-center gap-1 text-xs font-medium uppercase tracking-[0.18em] text-fg/80">
          <Star className="size-3 fill-accent text-accent" /> TMDB
        </p>
        <p className="mt-1 text-xs text-subtle">{compactNumber(votes)} votes</p>
      </div>
    </div>
  )
}

function Overview({ text }: { text: string }) {
  const [open, setOpen] = useState(false)
  const long = text.length > 260
  return (
    <div className="mt-7 max-w-2xl">
      <p className={cn('text-pretty text-base leading-relaxed text-fg/80 sm:text-lg', long && !open && 'line-clamp-3')}>{text}</p>
      {long && (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="mt-2 text-sm font-medium text-accent underline-offset-4 hover:underline"
        >
          {open ? 'Show less' : 'Read more'}
        </button>
      )}
    </div>
  )
}

/** Poster slot. If you arrived by clicking a poster, that poster flies here; otherwise it swings in. */
function HeroPoster({ movie }: { movie: Movie }) {
  const slotRef = useRef<HTMLDivElement>(null)
  const [origin] = useState(() => (prefersReducedMotion() ? null : peekPosterOrigin(movie.tmdbId)))
  const [landed, setLanded] = useState(!origin)

  return (
    <div className="order-first w-40 sm:w-52 lg:order-none lg:w-full" style={{ perspective: 1200 }}>
      <motion.div
        initial={origin ? false : { opacity: 0, rotateY: -18, y: 40, scale: 0.94 }}
        animate={{ opacity: 1, rotateY: 0, y: 0, scale: 1 }}
        transition={{ duration: 1.3, delay: 0.35, ease: ease.cinematic }}
      >
        <TiltCard className="rounded-2xl" max={7}>
          <div
            ref={slotRef}
            className={cn(
              'relative aspect-[2/3] overflow-hidden rounded-2xl border border-white/10 bg-surface-2 shadow-[0_40px_80px_-20px_rgb(0_0_0/0.8),0_0_80px_-10px_rgb(var(--tint)/0.35)]',
              !landed && 'opacity-0',
            )}
          >
            <PosterImage path={movie.posterPath} title={movie.title} seed={movie.id} priority sizes="(min-width: 1024px) 340px, (min-width: 640px) 208px, 160px" />
            <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10" />
          </div>
        </TiltCard>
        {/* Reflection on the "floor" */}
        <div
          aria-hidden
          className={cn('mt-2 hidden h-24 overflow-hidden rounded-2xl opacity-25 blur-[2px] lg:block', !landed && 'opacity-0')}
          style={{ maskImage: 'linear-gradient(to bottom, black, transparent 80%)', WebkitMaskImage: 'linear-gradient(to bottom, black, transparent 80%)' }}
        >
          {movie.posterPath && <img src={posterUrl(movie.posterPath, 'w500')!} alt="" className="w-full -scale-y-100 object-cover object-bottom" />}
        </div>
      </motion.div>

      {origin && !landed && (
        <FlyingPoster
          origin={origin}
          targetRef={slotRef}
          onLanded={() => {
            clearPosterOrigin()
            setLanded(true)
          }}
        />
      )}
    </div>
  )
}
