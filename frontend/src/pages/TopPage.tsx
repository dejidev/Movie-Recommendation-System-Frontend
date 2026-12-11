import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'motion/react'
import { Crown } from 'lucide-react'
import { getMostRecommended } from '../api/trending'
import { PageHeader } from '../components/layout/PageHeader'
import { CountUp, TiltCard } from '../components/motion'
import { BoardRow, NoVerdicts } from '../components/movie/Leaderboard'
import { PosterImage } from '../components/movie/PosterImage'
import { ErrorState, Segmented, Skeleton } from '../components/ui'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { posterUrl } from '../lib/images'
import { recordPosterOrigin } from '../lib/posterOrigin'
import { ease } from '../theme/motion'
import type { RecommendedMovie } from '../types/api'

type MinVotes = '3' | '10' | '25'
const THRESHOLDS: { value: MinVotes; label: string }[] = [
  { value: '3', label: '3+ votes' },
  { value: '10', label: '10+ votes' },
  { value: '25', label: '25+ votes' },
]

const METALS = {
  1: { name: 'Gold', from: '#ffe29a', to: '#d9952b', glow: 'rgb(242 181 68 / 0.45)', step: 'h-36 sm:h-44' },
  2: { name: 'Silver', from: '#f1f4f9', to: '#8d97a8', glow: 'rgb(200 210 225 / 0.3)', step: 'h-24 sm:h-32' },
  3: { name: 'Bronze', from: '#f0b98d', to: '#9a5a32', glow: 'rgb(208 139 91 / 0.3)', step: 'h-16 sm:h-24' },
} as const

/** /top — the community's most recommended films: a podium, then the rest of the board. */
export default function TopPage() {
  const [params, setParams] = useSearchParams()
  const min: MinVotes = (['10', '25'] as const).find((v) => v === params.get('min')) ?? '3'
  useDocumentTitle('Most recommended')

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['movies', 'most-recommended', Number(min), 50],
    queryFn: () => getMostRecommended(Number(min), 50),
    staleTime: 60_000,
  })
  const movies = data?.movies ?? []

  return (
    <div className="pb-32">
      <PageHeader
        eyebrow="Most recommended"
        title="The community’s favourites"
        intro="Ranked by 👍 against 👎, weighted by how many voted, so 95 out of 100 beats a lucky 1 out of 1. Raise the bar to see only the most-voted films."
      >
        <Segmented
          value={min}
          onChange={(v) => setParams(v === '3' ? {} : { min: v }, { replace: true })}
          options={THRESHOLDS}
          label="Minimum votes"
          layoutId="top-min"
        />
      </PageHeader>

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {isPending ? (
          <div className="grid grid-cols-3 items-end gap-4 sm:gap-8">
            {[2, 1, 3].map((p) => (
              <Skeleton key={p} className={`aspect-[2/3] rounded-2xl ${p === 1 ? '' : 'scale-90'}`} />
            ))}
          </div>
        ) : isError ? (
          <ErrorState title="Couldn’t load the board" onRetry={() => void refetch()} />
        ) : movies.length === 0 ? (
          <NoVerdicts />
        ) : (
          <>
            <Podium movies={movies.slice(0, 3)} />
            {movies.length > 3 && (
              <ol className="mt-20 grid gap-3 md:grid-cols-2 md:gap-4">
                {movies.slice(3).map((m, i) => (
                  <motion.li
                    key={m.id}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.7, delay: (i % 2) * 0.06, ease: ease.cinematic }}
                  >
                    <BoardRow movie={m} rank={i + 4} />
                  </motion.li>
                ))}
              </ol>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function Podium({ movies }: { movies: RecommendedMovie[] }) {
  // Second, first, third: the winner stands in the middle.
  const places = [
    { movie: movies[1], place: 2 as const },
    { movie: movies[0], place: 1 as const },
    { movie: movies[2], place: 3 as const },
  ]
  return (
    <div className="relative mx-auto max-w-4xl pt-10">
      {/* Spotlight on the winner */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -top-24 left-1/2 h-[560px] w-[520px] -translate-x-1/2"
        style={{
          background: 'conic-gradient(from 180deg at 50% 0%, transparent 155deg, rgb(255 236 190 / 0.10) 172deg, rgb(255 236 190 / 0.16) 180deg, rgb(255 236 190 / 0.10) 188deg, transparent 205deg)',
          maskImage: 'linear-gradient(to bottom, black 30%, transparent)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 30%, transparent)',
          transformOrigin: '50% 0%',
        }}
        initial={{ opacity: 0, scaleX: 0.3 }}
        animate={{ opacity: 1, scaleX: 1 }}
        transition={{ duration: 1.4, delay: 0.9, ease: ease.cinematic }}
      />
      <div className="relative grid grid-cols-3 items-end gap-3 sm:gap-8">
        {places.map(({ movie, place }) => (movie ? <PodiumPlace key={movie.id} movie={movie} place={place} /> : <div key={place} />))}
      </div>
      <div className="h-px bg-gradient-to-r from-transparent via-line-strong to-transparent" />
    </div>
  )
}

function PodiumPlace({ movie, place }: { movie: RecommendedMovie; place: 1 | 2 | 3 }) {
  const metal = METALS[place]
  const { percent, thumbsUp, thumbsDown } = movie.recommendation
  const votes = thumbsUp + thumbsDown
  const delay = place === 1 ? 0.45 : place === 2 ? 0.25 : 0.1

  return (
    <motion.div
      className="flex flex-col items-center"
      initial={{ opacity: 0, y: 80 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.1, delay, ease: ease.cinematic }}
    >
      <Link
        to={`/movies/${movie.tmdbId}`}
        onClick={(e) => recordPosterOrigin(movie.tmdbId, e.currentTarget.querySelector('[data-poster]'), posterUrl(movie.posterPath, 'w500'))}
        className={`group block w-full ${place === 1 ? '' : 'px-2 sm:px-5'}`}
      >
        {place === 1 && (
          <motion.span
            className="mb-3 flex justify-center text-accent"
            initial={{ opacity: 0, y: -10, rotate: -15 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ duration: 0.8, delay: 1.2, ease: ease.cinematic }}
          >
            <Crown className="size-7 fill-accent/30 drop-shadow-[0_0_12px_rgb(242_181_68/0.6)]" />
          </motion.span>
        )}
        <TiltCard className="rounded-2xl" max={8}>
          <div
            data-poster
            className="relative aspect-[2/3] overflow-hidden rounded-2xl border bg-surface-2 transition-shadow duration-500"
            style={{ borderColor: `${metal.to}66`, boxShadow: `0 30px 60px -20px rgb(0 0 0 / 0.8), 0 0 50px -10px ${metal.glow}` }}
          >
            <PosterImage path={movie.posterPath} title={movie.title} seed={movie.id} priority sizes="(min-width: 640px) 280px, 30vw" />
          </div>
        </TiltCard>
        <div className="mt-4 text-center">
          <p className="line-clamp-2 text-sm font-medium transition-colors group-hover:text-accent sm:text-base">{movie.title}</p>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums sm:text-4xl" style={{ color: metal.from }}>
            <CountUp value={percent} />%
          </p>
          <p className="text-[11px] text-subtle sm:text-xs">
            {votes.toLocaleString()} {votes === 1 ? 'vote' : 'votes'}
          </p>
        </div>
      </Link>

      {/* The step */}
      <motion.div
        className={`relative mt-5 w-full origin-bottom overflow-hidden rounded-t-2xl border-x border-t ${metal.step}`}
        style={{
          borderColor: `${metal.to}55`,
          background: `linear-gradient(to bottom, ${metal.to}33, transparent)`,
        }}
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ duration: 0.9, delay: delay - 0.05, ease: ease.cinematic }}
      >
        <span className="absolute inset-x-0 top-0 h-px" style={{ background: `linear-gradient(to right, transparent, ${metal.from}, transparent)` }} />
        <span
          className="absolute inset-x-0 top-3 text-center font-display text-4xl font-bold sm:text-6xl"
          style={{ backgroundImage: `linear-gradient(to bottom, ${metal.from}, ${metal.to})`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}
        >
          {place}
        </span>
        <span className="sr-only">{metal.name}</span>
      </motion.div>
    </motion.div>
  )
}
