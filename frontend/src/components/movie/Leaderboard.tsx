import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowRight, ThumbsUp } from 'lucide-react'
import { posterUrl } from '../../lib/images'
import { releaseYear } from '../../lib/movieFormat'
import { recordPosterOrigin } from '../../lib/posterOrigin'
import { ease } from '../../theme/motion'
import type { RecommendedMovie } from '../../types/api'
import { Button } from '../ui'
import { PosterImage } from './PosterImage'

/** One line of the Most recommended board: rank, poster, title, animated recommend bar. */
export function BoardRow({ movie, rank }: { movie: RecommendedMovie; rank: number }) {
  const { percent, thumbsUp, thumbsDown } = movie.recommendation
  const votes = thumbsUp + thumbsDown
  const year = releaseYear(movie.releaseDate)
  return (
    <Link
      to={`/movies/${movie.tmdbId}`}
      onClick={(e) => recordPosterOrigin(movie.tmdbId, e.currentTarget.querySelector('[data-poster]'), posterUrl(movie.posterPath, 'w500'))}
      className="glass group relative flex items-center gap-4 overflow-hidden rounded-2xl p-3 pr-5 transition-colors duration-500 hover:border-line-strong hover:bg-white/[0.06] sm:gap-5"
    >
      <span
        className={`w-10 shrink-0 text-center font-display text-3xl font-bold tabular-nums sm:w-12 sm:text-4xl ${rank <= 3 ? 'text-gold' : 'text-white/25'}`}
      >
        {rank}
      </span>
      <div
        data-poster
        className="relative aspect-[2/3] w-16 shrink-0 overflow-hidden rounded-xl border border-line bg-surface-2 shadow-panel transition-transform duration-500 ease-[var(--ease-cinematic)] group-hover:-translate-y-1 group-hover:-rotate-2 sm:w-[72px]"
      >
        <PosterImage path={movie.posterPath} title={movie.title} seed={movie.id} sizes="72px" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium transition-colors group-hover:text-accent">{movie.title}</p>
        <p className="mt-0.5 truncate text-xs text-subtle">{[year, movie.genres.slice(0, 2).join(', ')].filter(Boolean).join(' · ')}</p>
        <div className="mt-3 flex items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-accent/60 to-accent"
              initial={{ width: 0 }}
              whileInView={{ width: `${percent}%` }}
              viewport={{ once: true }}
              transition={{ duration: 1.3, delay: 0.2, ease: ease.cinematic }}
            />
          </div>
          <span className="shrink-0 text-xs tabular-nums text-muted">
            <span className="font-semibold text-accent">{Math.round(percent)}%</span> · {votes.toLocaleString()} {votes === 1 ? 'vote' : 'votes'}
          </span>
        </div>
      </div>
    </Link>
  )
}

/** A ghost leaderboard behind a call to cast the first votes. */
export function NoVerdicts() {
  return (
    <motion.div
      className="glass relative overflow-hidden rounded-[2rem]"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 1, ease: ease.cinematic }}
    >
      <div aria-hidden className="grid gap-3 p-6 opacity-40 blur-[3px] sm:p-8 md:grid-cols-2">
        {[92, 88, 81, 77].map((p, i) => (
          <div key={i} className="flex items-center gap-4 rounded-2xl border border-line p-3">
            <span className="w-8 text-center font-display text-2xl font-bold text-white/30">{i + 1}</span>
            <span className="aspect-[2/3] w-12 rounded-lg bg-white/10" />
            <span className="flex-1 space-y-2">
              <span className="block h-3 w-2/3 rounded bg-white/15" />
              <span className="block h-1.5 rounded-full bg-white/10">
                <span className="block h-full rounded-full bg-accent/50" style={{ width: `${p}%` }} />
              </span>
            </span>
          </div>
        ))}
      </div>
      <div className="absolute inset-0 grid place-items-center bg-gradient-to-t from-bg/90 via-bg/60 to-bg/30 p-6 text-center">
        <div className="max-w-md">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-accent/30 bg-accent/10 text-accent shadow-glow">
            <ThumbsUp className="size-6" />
          </span>
          <p className="mt-5 font-display text-2xl font-semibold">No verdicts yet</p>
          <p className="mt-2 text-sm text-muted">
            The board fills up as members recommend films. Seen something great? Give it the first 👍.
          </p>
          <Button asChild className="mt-6">
            <Link to="/movies">
              Find a film to rate <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>
    </motion.div>
  )
}
