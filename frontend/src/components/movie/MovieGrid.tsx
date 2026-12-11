import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { cn } from '../../lib/cn'
import { fadeUp, staggerContainer } from '../../theme/motion'
import type { Movie } from '../../types/api'
import { Skeleton } from '../ui'
import { MovieCard } from './MovieCard'

const gridClasses = 'grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6 md:grid-cols-4 xl:grid-cols-5'

/** Poster grid. Changing `resultKey` replays the staggered entrance for a new set of results. */
export function MovieGrid({
  movies,
  resultKey,
  className,
  meta,
}: {
  movies: Movie[]
  resultKey: string
  className?: string
  /** Caption under each card in place of the year. */
  meta?: (movie: Movie, index: number) => ReactNode
}) {
  return (
    <motion.ul
      key={resultKey}
      className={cn(gridClasses, className)}
      initial="hidden"
      animate="visible"
      variants={staggerContainer(0.035)}
    >
      {movies.map((movie, i) => (
        <motion.li key={movie.id} variants={fadeUp}>
          <MovieCard movie={movie} priority={i < 5} meta={meta?.(movie, i)} />
        </motion.li>
      ))}
    </motion.ul>
  )
}

export function MovieGridSkeleton({ count = 20, className }: { count?: number; className?: string }) {
  return (
    <ul className={cn(gridClasses, className)} aria-label="Loading movies">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="space-y-3">
          <Skeleton className="aspect-[2/3] rounded-2xl" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/4" />
        </li>
      ))}
    </ul>
  )
}
