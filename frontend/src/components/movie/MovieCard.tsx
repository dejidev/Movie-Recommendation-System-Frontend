import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { posterUrl } from '../../lib/images'
import { recordPosterOrigin } from '../../lib/posterOrigin'
import type { Movie } from '../../types/api'
import { TiltCard } from '../motion'
import { PosterImage } from './PosterImage'
import { RatingRing } from './RatingRing'

/** Poster card: tilts toward the mouse, reveals genres and overview on hover, links to the movie page. */
export function MovieCard({ movie, priority, meta }: { movie: Movie; priority?: boolean; /** Replaces the year line, e.g. activity or recommend badges. */ meta?: ReactNode }) {
  const year = movie.releaseDate?.slice(0, 4)
  const rated = movie.tmdbRating != null && movie.tmdbRating > 0 && (movie.tmdbVoteCount ?? 0) > 0

  return (
    <Link
      to={`/movies/${movie.tmdbId}`}
      className="group block rounded-2xl focus-visible:outline-none"
      onClick={(e) =>
        recordPosterOrigin(movie.tmdbId, e.currentTarget.querySelector('[data-poster]'), posterUrl(movie.posterPath, 'w500'))
      }
    >
      <TiltCard className="rounded-2xl" max={8}>
        <div
          data-poster
          className="relative aspect-[2/3] overflow-hidden rounded-2xl border border-line bg-surface-2 shadow-panel ring-accent transition-shadow duration-300 group-hover:shadow-glow group-focus-visible:ring-2"
        >
          <PosterImage path={movie.posterPath} title={movie.title} seed={movie.id} priority={priority} />

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-4 p-4 opacity-0 transition duration-500 ease-[var(--ease-cinematic)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
            {movie.genres.length > 0 && (
              <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.2em] text-accent">
                {movie.genres.slice(0, 2).join(' · ')}
              </p>
            )}
            {movie.overview && <p className="line-clamp-4 text-xs leading-relaxed text-fg/85">{movie.overview}</p>}
          </div>

          {rated && <RatingRing value={movie.tmdbRating!} className="absolute right-2.5 top-2.5" />}
        </div>
      </TiltCard>
      <div className="mt-3 px-0.5">
        <h3 className="line-clamp-1 font-sans text-sm font-medium transition-colors group-hover:text-accent">{movie.title}</h3>
        {meta ?? <p className="mt-1 text-xs text-subtle">{year ?? 'Release date unknown'}</p>}
      </div>
    </Link>
  )
}
