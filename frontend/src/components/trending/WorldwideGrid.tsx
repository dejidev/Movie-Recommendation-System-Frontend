import { useInfiniteQuery } from '@tanstack/react-query'
import { Star } from 'lucide-react'
import { getTrendingWorldwide, type TrendingWindow } from '../../api/trending'
import type { Movie } from '../../types/api'
import { MovieGrid, MovieGridSkeleton } from '../movie/MovieGrid'
import { Button, ErrorState } from '../ui'

const MAX_PAGES = 5

/** What's trending on TMDB, ranked, a page at a time. */
export function WorldwideGrid({ span }: { span: TrendingWindow }) {
  const { data, isPending, isError, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ['trending', 'worldwide-feed', span],
    queryFn: ({ pageParam }) => getTrendingWorldwide(span, pageParam),
    initialPageParam: 1,
    getNextPageParam: (_, pages) => (pages.length < MAX_PAGES ? pages.length + 1 : undefined),
    staleTime: 5 * 60_000,
  })

  if (isPending) return <MovieGridSkeleton count={10} />
  if (isError) return <ErrorState title="Couldn’t load worldwide trends" onRetry={() => void refetch()} />

  // TMDB pages can overlap as rankings shift; keep each film once.
  const seen = new Set<number>()
  const movies: Movie[] = []
  for (const page of data.pages) {
    for (const m of page.movies) {
      if (seen.has(m.tmdbId)) continue
      seen.add(m.tmdbId)
      movies.push(m)
    }
  }

  return (
    <>
      <MovieGrid movies={movies} resultKey={span} meta={(m, i) => <RankMeta movie={m} rank={i + 1} />} />
      {hasNextPage && (
        <div className="mt-14 flex justify-center">
          <Button variant="secondary" size="lg" loading={isFetchingNextPage} onClick={() => void fetchNextPage()}>
            Show more
          </Button>
        </div>
      )}
    </>
  )
}

function RankMeta({ movie, rank }: { movie: Movie; rank: number }) {
  const rated = movie.tmdbRating != null && movie.tmdbRating > 0 && (movie.tmdbVoteCount ?? 0) > 0
  return (
    <p className="mt-1 flex items-center gap-2 text-xs text-subtle">
      <span className={rank <= 3 ? 'font-semibold text-accent' : 'font-semibold text-fg/70'}>#{rank}</span>
      <span aria-hidden>·</span>
      {movie.releaseDate?.slice(0, 4) ?? 'Coming soon'}
      {rated && (
        <span className="flex items-center gap-1 text-accent">
          <Star className="size-3 fill-current" /> {movie.tmdbRating!.toFixed(1)}
        </span>
      )}
    </p>
  )
}
