import { useQuery } from '@tanstack/react-query'
import { motion } from 'motion/react'
import { getMostRecommended } from '../../api/trending'
import { ease } from '../../theme/motion'
import { Skeleton } from '../ui'
import { BoardRow, NoVerdicts } from '../movie/Leaderboard'
import { HomeSection, RailError } from './HomeSection'

const MIN_VOTES = 3

/** The community's best-loved films as a leaderboard. On a fresh site, an invitation to vote instead. */
export function MostRecommendedSection() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['movies', 'most-recommended', MIN_VOTES],
    queryFn: () => getMostRecommended(MIN_VOTES, 10),
    staleTime: 5 * 60_000,
    retry: 1,
  })
  const movies = data?.movies ?? []

  return (
    <HomeSection
      label="Most recommended"
      eyebrow="Most recommended"
      title="The community’s favourites"
      intro={`Ranked by 👍 versus 👎, weighted by how many people voted, so a film needs at least ${MIN_VOTES} votes to make the board.`}
      seeAll={movies.length > 0 ? { to: '/top', label: 'See the full board' } : undefined}
    >
      {isPending ? (
        <div className="grid gap-3 md:grid-cols-2">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <RailError what="the favourites" onRetry={() => void refetch()} />
      ) : movies.length === 0 ? (
        <NoVerdicts />
      ) : (
        <ol className="grid gap-3 md:grid-cols-2 md:gap-4">
          {movies.slice(0, 6).map((m, i) => (
            <motion.li
              key={m.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, delay: (i % 2) * 0.08 + Math.floor(i / 2) * 0.06, ease: ease.cinematic }}
            >
              <BoardRow movie={m} rank={i + 1} />
            </motion.li>
          ))}
        </ol>
      )}
    </HomeSection>
  )
}
