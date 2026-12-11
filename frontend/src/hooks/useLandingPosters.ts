import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getTrendingWorldwide } from '../api/trending'
import { movieToPoster, samplePosters, type LandingPoster } from '../lib/posterArt'

/**
 * Posters for the landing page: this week's worldwide trending movies,
 * or generated sample art if the API can't be reached.
 * `posters` is null while the first request is in flight.
 */
export function useLandingPosters(): { posters: LandingPoster[] | null; isSample: boolean } {
  const query = useQuery({
    queryKey: ['trending', 'worldwide', 'week', 1],
    queryFn: () => getTrendingWorldwide('week', 1),
    staleTime: 5 * 60_000,
    retry: 1,
  })

  return useMemo(() => {
    const movies = query.data?.movies.filter((m) => m.posterPath)
    if (movies?.length) return { posters: movies.map(movieToPoster), isSample: false }
    if (query.isError || query.data) return { posters: samplePosters, isSample: true }
    return { posters: null, isSample: false }
  }, [query.data, query.isError])
}
