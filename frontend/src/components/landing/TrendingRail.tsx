import { useState } from 'react'
import { Link } from 'react-router-dom'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'motion/react'
import { Star } from 'lucide-react'
import { getTrendingWorldwide, type TrendingWindow } from '../../api/trending'
import { posterUrl } from '../../lib/images'
import { recordPosterOrigin } from '../../lib/posterOrigin'
import { ease } from '../../theme/motion'
import type { Movie } from '../../types/api'
import { HomeSection, RailError, RailSkeleton } from '../home/HomeSection'
import { TiltCard } from '../motion'
import { Segmented } from '../ui'
import { PosterImage } from '../movie/PosterImage'
import { Rail } from '../movie/Rail'

const WINDOWS: { value: TrendingWindow; label: string }[] = [
  { value: 'day', label: 'Today' },
  { value: 'week', label: 'This week' },
]

/** "Trending worldwide": the top ten on TMDB with giant outlined ranks, switchable between today and this week. */
export function TrendingRail() {
  const [span, setSpan] = useState<TrendingWindow>('week')
  const { data, isPending, isError, isPlaceholderData, refetch } = useQuery({
    // Same key as the hero's posters, so "This week" is already loaded.
    queryKey: ['trending', 'worldwide', span, 1],
    queryFn: () => getTrendingWorldwide(span, 1),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60_000,
    retry: 1,
  })
  const movies = data?.movies.slice(0, 10) ?? []

  return (
    <HomeSection
      label="Trending worldwide"
      eyebrow="Now showing"
      title="Trending worldwide"
      aside={<Segmented value={span} onChange={setSpan} options={WINDOWS} label="Time window" layoutId="trending-window" />}
      seeAll={{ to: '/trending', label: 'See all trending' }}
    >
      {isPending ? (
        <RailSkeleton />
      ) : isError ? (
        <RailError what="what’s trending" onRetry={() => void refetch()} />
      ) : (
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={data.window}
            initial={{ opacity: 0, x: 40, filter: 'blur(6px)' }}
            animate={{ opacity: isPlaceholderData ? 0.5 : 1, x: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, x: -40, filter: 'blur(6px)' }}
            transition={{ duration: 0.6, ease: ease.cinematic }}
          >
            <Rail label={`Trending ${span === 'day' ? 'today' : 'this week'}`} arrowTop="42%" bleed>
              {movies.map((m, i) => (
                <motion.li
                  key={m.id}
                  className="shrink-0 snap-start"
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.9, delay: Math.min(i, 6) * 0.07, ease: ease.cinematic }}
                >
                  <RankCard movie={m} rank={i + 1} />
                </motion.li>
              ))}
            </Rail>
          </motion.div>
        </AnimatePresence>
      )}
    </HomeSection>
  )
}


function RankCard({ movie, rank }: { movie: Movie; rank: number }) {
  const year = movie.releaseDate?.slice(0, 4)
  const rated = movie.tmdbRating != null && movie.tmdbRating > 0 && (movie.tmdbVoteCount ?? 0) > 0
  return (
    <Link
      to={`/movies/${movie.tmdbId}`}
      className="group relative block select-none pl-10 sm:pl-14"
      draggable={false}
      onClick={(e) => recordPosterOrigin(movie.tmdbId, e.currentTarget.querySelector('[data-poster]'), posterUrl(movie.posterPath, 'w500'))}
    >
      <span
        aria-hidden
        className="absolute -left-1 bottom-10 font-display text-[7rem] font-bold leading-none text-transparent transition-[-webkit-text-stroke-color] duration-500 [-webkit-text-stroke:1.5px_rgb(255_255_255/0.22)] group-hover:[-webkit-text-stroke-color:var(--color-accent)] sm:text-[9rem]"
      >
        {rank}
      </span>
      <TiltCard className="relative w-[160px] rounded-2xl sm:w-[200px]" max={8}>
        <div
          data-poster
          className="relative aspect-[2/3] overflow-hidden rounded-2xl border border-line bg-surface-2 shadow-panel transition-shadow duration-500 group-hover:shadow-glow"
        >
          <PosterImage path={movie.posterPath} title={movie.title} seed={movie.id} sizes="(min-width: 640px) 200px, 160px" />
        </div>
      </TiltCard>
      <div className="mt-4 w-[160px] sm:w-[200px]">
        <p className="truncate font-medium transition-colors group-hover:text-accent">{movie.title}</p>
        <p className="mt-1 flex items-center gap-2 text-xs text-subtle">
          {year ?? 'Coming soon'}
          {rated && (
            <span className="flex items-center gap-1 text-accent">
              <Star className="size-3 fill-current" /> {movie.tmdbRating!.toFixed(1)}
            </span>
          )}
        </p>
      </div>
    </Link>
  )
}
