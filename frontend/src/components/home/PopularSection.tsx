import { useQuery } from '@tanstack/react-query'
import { motion } from 'motion/react'
import { getPopular } from '../../api/trending'
import { ease } from '../../theme/motion'
import { MovieCard } from '../movie/MovieCard'
import { Rail } from '../movie/Rail'
import { HomeSection, RailError, RailSkeleton } from './HomeSection'

/** What's popular on TMDB right now. */
export function PopularSection() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['movies', 'popular', 1],
    queryFn: () => getPopular(1),
    staleTime: 10 * 60_000,
    retry: 1,
  })

  return (
    <HomeSection
      label="Popular right now"
      eyebrow="Popular"
      title="Everyone’s talking about"
      seeAll={{ to: '/movies?sort=popular', label: 'Browse popular' }}
    >
      {isPending ? (
        <RailSkeleton />
      ) : isError ? (
        <RailError what="popular films" onRetry={() => void refetch()} />
      ) : (
        <Rail label="Popular films" arrowTop="42%" bleed>
          {data.movies.slice(0, 20).map((m, i) => (
            <motion.li
              key={m.id}
              className="w-40 shrink-0 snap-start sm:w-48"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.8, delay: Math.min(i, 6) * 0.06, ease: ease.cinematic }}
            >
              <MovieCard movie={m} />
            </motion.li>
          ))}
        </Rail>
      )}
    </HomeSection>
  )
}
