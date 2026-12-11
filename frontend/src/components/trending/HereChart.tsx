import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'motion/react'
import { Flame, HelpCircle, Sparkles } from 'lucide-react'
import { getTrendingHere } from '../../api/trending'
import { cn } from '../../lib/cn'
import { posterUrl } from '../../lib/images'
import { releaseYear } from '../../lib/movieFormat'
import { recordPosterOrigin } from '../../lib/posterOrigin'
import { ease } from '../../theme/motion'
import type { TrendingHere, TrendingMovie } from '../../types/api'
import { CountUp } from '../motion'
import { PosterImage } from '../movie/PosterImage'
import { Button, ErrorState, Skeleton, Tooltip } from '../ui'

type Signal = keyof TrendingHere['scoring']

// Order, colours and labels of the score's ingredients.
const SIGNALS: { key: Signal; stat: keyof TrendingMovie['trending']; label: string; color: string }[] = [
  { key: 'thumbsUp', stat: 'thumbsUp', label: '👍 Recommended', color: 'var(--color-accent)' },
  { key: 'watched', stat: 'watched', label: 'Watched', color: 'var(--color-cool)' },
  { key: 'comments', stat: 'comments', label: 'Comments', color: 'var(--color-success)' },
  { key: 'watchlisted', stat: 'watchlisted', label: 'Saved', color: '#7dd3fc' },
  { key: 'thumbsDown', stat: 'thumbsDown', label: '👎 Not for me', color: '#fb7185' },
]

/** "Trending here": a ranked chart of what members did, each with how its score was made. */
export function HereChart({ days, onWiden }: { days: number; onWiden?: () => void }) {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['trending', 'here', days, 50],
    queryFn: () => getTrendingHere(days, 50),
    staleTime: 60_000,
  })

  if (isPending) return <ChartSkeleton />
  if (isError) return <ErrorState title="Couldn’t load the community chart" onRetry={() => void refetch()} />
  if (data.movies.length === 0) return <QuietWeek days={days} onWiden={onWiden} />

  const top = data.movies[0].trending.score || 1
  return (
    <div>
      <ScoringNote scoring={data.scoring} days={days} />
      <ol className="mt-6 divide-y divide-line">
        {data.movies.map((m, i) => (
          <motion.li
            key={m.id}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, delay: Math.min(i, 5) * 0.05, ease: ease.cinematic }}
          >
            <ChartRow movie={m} rank={i + 1} scoring={data.scoring} topScore={top} />
          </motion.li>
        ))}
      </ol>
    </div>
  )
}

function ScoringNote({ scoring, days }: { scoring: TrendingHere['scoring']; days: number }) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-xs text-muted">
      <Tooltip
        content={
          <span className="block space-y-1 py-1">
            <span className="block font-medium text-fg">Each action in the last {days} days adds points:</span>
            {SIGNALS.map((s) => (
              <span key={s.key} className="flex justify-between gap-6">
                <span>{s.label}</span>
                <span className="font-semibold text-accent">+{scoring[s.key]}</span>
              </span>
            ))}
          </span>
        }
      >
        <button type="button" className="inline-flex items-center gap-1.5 font-medium text-fg underline-offset-4 hover:underline">
          <HelpCircle className="size-4 text-accent" /> How is this scored?
        </button>
      </Tooltip>
      {SIGNALS.map((s) => (
        <span key={s.key} className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full" style={{ background: s.color }} />
          {s.label} ×{scoring[s.key]}
        </span>
      ))}
    </div>
  )
}

function ChartRow({ movie, rank, scoring, topScore }: { movie: TrendingMovie; rank: number; scoring: TrendingHere['scoring']; topScore: number }) {
  const t = movie.trending
  const parts = SIGNALS.map((s) => ({ ...s, count: t[s.stat], points: t[s.stat] * scoring[s.key] })).filter((p) => p.points > 0)
  const total = parts.reduce((sum, p) => sum + p.points, 0) || 1
  const year = releaseYear(movie.releaseDate)
  const podium = rank <= 3

  return (
    <Link
      to={`/movies/${movie.tmdbId}`}
      onClick={(e) => recordPosterOrigin(movie.tmdbId, e.currentTarget.querySelector('[data-poster]'), posterUrl(movie.posterPath, 'w500'))}
      className="group grid grid-cols-[3.5rem_4rem_minmax(0,1fr)] items-center gap-4 py-6 sm:grid-cols-[6rem_5rem_minmax(0,1fr)_auto] sm:gap-6"
    >
      <span
        className={cn(
          'text-center font-display text-5xl font-bold leading-none tabular-nums transition-colors duration-500 sm:text-7xl',
          podium ? 'text-gold' : 'text-transparent [-webkit-text-stroke:1.5px_rgb(255_255_255/0.2)] group-hover:[-webkit-text-stroke-color:var(--color-accent)]',
        )}
      >
        {rank}
      </span>
      <div
        data-poster
        className="relative aspect-[2/3] overflow-hidden rounded-xl border border-line bg-surface-2 shadow-panel transition-transform duration-500 ease-[var(--ease-cinematic)] group-hover:-translate-y-1 group-hover:-rotate-2"
      >
        <PosterImage path={movie.posterPath} title={movie.title} seed={movie.id} sizes="80px" />
      </div>
      <div className="min-w-0">
        <p className="truncate font-display text-lg font-semibold transition-colors group-hover:text-accent sm:text-xl">{movie.title}</p>
        <p className="mt-0.5 truncate text-xs text-subtle">{[year, movie.genres.slice(0, 2).join(', ')].filter(Boolean).join(' · ')}</p>

        {/* Bar length is relative to #1; its segments show where the points came from. */}
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[0.05]">
          <motion.div
            className="flex h-full overflow-hidden rounded-full"
            initial={{ width: 0 }}
            whileInView={{ width: `${(t.score / topScore) * 100}%` }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, delay: 0.15, ease: ease.cinematic }}
          >
            {parts.map((p) => (
              <span key={p.key} className="h-full" style={{ width: `${(p.points / total) * 100}%`, background: p.color }} />
            ))}
          </motion.div>
        </div>
        <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
          {parts.map((p) => (
            <span key={p.key} className="inline-flex items-center gap-1">
              <span className="size-1.5 rounded-full" style={{ background: p.color }} />
              {p.count} {p.label.replace(/^👍 |^👎 /, '').toLowerCase()}
            </span>
          ))}
        </p>
      </div>
      <div className="col-span-3 flex items-baseline gap-2 pl-[calc(3.5rem+1rem)] sm:col-span-1 sm:block sm:pl-0 sm:text-right">
        <span className="text-[10px] uppercase tracking-[0.25em] text-subtle sm:block">Heat</span>
        <span className={cn('inline-flex items-center gap-1 font-display text-2xl font-bold tabular-nums sm:text-3xl', podium ? 'text-accent' : 'text-fg')}>
          {rank === 1 && <Flame className="size-5" />}
          <CountUp value={t.score} />
        </span>
      </div>
    </Link>
  )
}

function QuietWeek({ days, onWiden }: { days: number; onWiden?: () => void }) {
  return (
    <div className="glass relative flex flex-col items-center overflow-hidden rounded-[2rem] px-6 py-20 text-center">
      <div className="pointer-events-none absolute -top-24 size-72 rounded-full bg-accent/10 blur-3xl" />
      <span className="relative grid size-16 place-items-center rounded-2xl border border-line bg-white/5 text-accent">
        <Sparkles className="size-7" />
      </span>
      <p className="relative mt-6 font-display text-2xl font-semibold">A quiet {days === 7 ? 'week' : 'month'}</p>
      <p className="relative mt-2 max-w-md text-sm text-muted">
        Nobody has recommended, watched or discussed a film here in the last {days} days. Your next 👍 puts a film on the chart.
      </p>
      <div className="relative mt-7 flex flex-wrap justify-center gap-3">
        {onWiden && (
          <Button variant="secondary" onClick={onWiden}>
            Look at the last 30 days
          </Button>
        )}
        <Button asChild>
          <Link to="/movies">Find a film</Link>
        </Button>
      </div>
    </div>
  )
}

function ChartSkeleton() {
  return (
    <div className="space-y-6 pt-10">
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="flex items-center gap-6">
          <Skeleton className="h-14 w-14 rounded-xl sm:w-20" />
          <Skeleton className="aspect-[2/3] w-16 rounded-xl sm:w-20" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-2 w-2/3 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  )
}
