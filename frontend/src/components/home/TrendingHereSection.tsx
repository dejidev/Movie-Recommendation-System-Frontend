import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'motion/react'
import { ArrowRight, Bookmark, Eye, Flame, MessageCircle, ThumbsDown, ThumbsUp } from 'lucide-react'
import { getTrendingHere } from '../../api/trending'
import { cn } from '../../lib/cn'
import { backdropUrl, posterUrl } from '../../lib/images'
import { formatRuntime, releaseYear } from '../../lib/movieFormat'
import { recordPosterOrigin } from '../../lib/posterOrigin'
import { ease } from '../../theme/motion'
import type { TrendingMovie } from '../../types/api'
import { CountUp } from '../motion'
import { MovieCard } from '../movie/MovieCard'
import { PosterImage } from '../movie/PosterImage'
import { Rail } from '../movie/Rail'
import { HomeSection, RailError } from './HomeSection'

const DAYS = 7

/** What this community has been watching, recommending and talking about. Hidden on a quiet week. */
export function TrendingHereSection() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['trending', 'here', DAYS],
    queryFn: () => getTrendingHere(DAYS, 20),
    staleTime: 60_000,
    retry: 1,
  })

  // Nothing to show until it loads, and nothing at all if nobody's been active.
  if (isPending || (data && data.movies.length === 0)) return null

  const [top, ...rest] = data?.movies ?? []

  return (
    <HomeSection
      label="Trending in this community"
      eyebrow="Trending here"
      title="What our members are into"
      intro="Ranked by what people here actually did this week: recommendations, watches, comments and saves."
      aside={<LiveChip />}
      seeAll={{ to: '/trending', label: 'Full chart' }}
    >
      <div className="pointer-events-none absolute left-1/2 top-1/3 -z-10 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-accent/[0.05] blur-[140px]" />
      {isError ? (
        <RailError what="community trends" onRetry={() => void refetch()} />
      ) : (
        <>
          <Spotlight movie={top} />
          {rest.length > 0 && (
            <div className="mt-14">
              <Rail label="More trending in the community" arrowTop="42%" bleed>
                {rest.map((m, i) => (
                  <motion.li
                    key={m.id}
                    className="w-40 shrink-0 snap-start sm:w-48"
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.8, delay: Math.min(i, 6) * 0.06, ease: ease.cinematic }}
                  >
                    <MovieCard movie={m} meta={<ActivityLine movie={m} rank={i + 2} />} />
                  </motion.li>
                ))}
              </Rail>
            </div>
          )}
        </>
      )}
    </HomeSection>
  )
}

function LiveChip() {
  return (
    <span className="glass inline-flex h-9 items-center gap-2.5 rounded-full px-4 text-xs font-medium text-muted">
      <span className="relative flex size-2">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60 motion-reduce:hidden" />
        <span className="relative inline-flex size-2 rounded-full bg-success" />
      </span>
      Last {DAYS} days
    </span>
  )
}

/** "#3 · 4 👍 · 2 comments" */
function ActivityLine({ movie, rank }: { movie: TrendingMovie; rank: number }) {
  return (
    <p className="mt-1 flex items-center gap-1.5 text-xs text-subtle">
      <span className="font-semibold text-accent">#{rank}</span>
      <span aria-hidden>·</span>
      <span className="truncate">{activitySummary(movie.trending, 2)}</span>
    </p>
  )
}

function activitySummary(t: TrendingMovie['trending'], max: number) {
  const parts = [
    t.thumbsUp && `${t.thumbsUp} 👍`,
    t.watched && `${t.watched} watched`,
    t.comments && `${t.comments} ${t.comments === 1 ? 'comment' : 'comments'}`,
    t.watchlisted && `${t.watchlisted} saved`,
    t.thumbsDown && `${t.thumbsDown} 👎`,
  ].filter(Boolean)
  return parts.slice(0, max).join(' · ') || 'New activity'
}

/** The community's #1 this week, given the whole stage. */
function Spotlight({ movie }: { movie: TrendingMovie }) {
  const [loaded, setLoaded] = useState(false)
  const backdrop = backdropUrl(movie.backdropPath, 'w1280') ?? posterUrl(movie.posterPath, 'w780')
  const t = movie.trending
  const year = releaseYear(movie.releaseDate)
  const runtime = formatRuntime(movie.runtime)

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 1.2, ease: ease.cinematic }}
    >
      <Link
        to={`/movies/${movie.tmdbId}`}
        onClick={(e) => recordPosterOrigin(movie.tmdbId, e.currentTarget.querySelector('[data-poster]'), posterUrl(movie.posterPath, 'w500'))}
        className="group relative block overflow-hidden rounded-[2rem] border border-line bg-surface shadow-panel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        {backdrop && (
          <img
            src={backdrop}
            alt=""
            loading="lazy"
            onLoad={() => setLoaded(true)}
            className={cn(
              'absolute inset-0 size-full object-cover transition-[transform,opacity] duration-[1600ms] ease-[var(--ease-cinematic)] group-hover:scale-105',
              loaded ? 'opacity-100' : 'opacity-0',
              !movie.backdropPath && 'scale-125 blur-2xl',
            )}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-bg via-bg/85 to-bg/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-bg/90 via-transparent to-transparent" />
        <div className="film-grain pointer-events-none absolute inset-0 opacity-[0.05]" />

        <div className="relative grid gap-8 p-6 sm:p-10 md:grid-cols-[200px_minmax(0,1fr)] md:items-end lg:grid-cols-[240px_minmax(0,1fr)] lg:p-14">
          <div
            data-poster
            className="relative aspect-[2/3] w-36 overflow-hidden rounded-2xl border border-white/10 bg-surface-2 shadow-[0_30px_60px_-15px_rgb(0_0_0/0.8)] transition-transform duration-700 ease-[var(--ease-cinematic)] group-hover:-translate-y-2 group-hover:-rotate-1 sm:w-44 md:w-full"
          >
            <PosterImage path={movie.posterPath} title={movie.title} seed={movie.id} sizes="(min-width: 1024px) 240px, (min-width: 768px) 200px, 176px" />
          </div>

          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              <Flame className="size-3.5" /> #1 in the community
            </p>
            <h3 className="mt-5 text-balance font-display text-4xl font-bold leading-[1] tracking-tight sm:text-5xl lg:text-6xl">{movie.title}</h3>
            <p className="mt-3 flex flex-wrap items-center gap-x-3 text-sm text-muted">
              {year && <span>{year}</span>}
              {runtime && <span>· {runtime}</span>}
              {movie.genres.length > 0 && <span>· {movie.genres.slice(0, 2).join(', ')}</span>}
            </p>
            {movie.overview && <p className="mt-5 line-clamp-2 max-w-2xl leading-relaxed text-fg/75">{movie.overview}</p>}

            <ul className="mt-8 flex flex-wrap gap-2.5">
              <Signal icon={<ThumbsUp />} value={t.thumbsUp} label="recommend" tone="accent" />
              <Signal icon={<Eye />} value={t.watched} label="watched" />
              <Signal icon={<MessageCircle />} value={t.comments} label="comments" />
              <Signal icon={<Bookmark />} value={t.watchlisted} label="saved" />
              <Signal icon={<ThumbsDown />} value={t.thumbsDown} label="not for them" tone="cool" />
            </ul>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-5 border-t border-white/10 pt-6">
              <p className="flex items-baseline gap-3">
                <span className="text-xs uppercase tracking-[0.25em] text-subtle">Heat score</span>
                <CountUp value={t.score} className="text-gold font-display text-3xl font-bold tabular-nums" />
              </p>
              <span className="inline-flex items-center gap-2 text-sm font-medium text-fg transition-colors group-hover:text-accent">
                Open film <ArrowRight className="size-4 transition-transform duration-500 group-hover:translate-x-1.5" />
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}

function Signal({ icon, value, label, tone }: { icon: ReactNode; value: number; label: string; tone?: 'accent' | 'cool' }) {
  if (!value) return null
  return (
    <li
      className={cn(
        'glass inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm [&_svg]:size-4',
        tone === 'accent' ? '[&_svg]:text-accent' : tone === 'cool' ? '[&_svg]:text-cool' : '[&_svg]:text-fg/70',
      )}
    >
      {icon}
      <span className="font-semibold tabular-nums">{value.toLocaleString()}</span>
      <span className="text-muted">{label}</span>
    </li>
  )
}
