import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { getMovie, updateMyStatus } from '../api/movies'
import { getStatus } from '../lib/errors'
import type { Movie, MyStatus } from '../types/api'

export const movieKey = (id: string) => ['movie', id] as const

/** A movie already in some list we fetched (browse, trending…), to paint the page instantly. */
function findCachedMovie(queryClient: QueryClient, id: string): Movie | undefined {
  const lists = queryClient.getQueriesData<{ movies?: Movie[] }>({
    predicate: (q) => q.queryKey[0] === 'movies' || q.queryKey[0] === 'trending' || q.queryKey[0] === 'me',
  })
  for (const [, data] of lists) {
    const hit = data?.movies?.find((m) => String(m.tmdbId) === id || m.id === id)
    if (hit) return hit
  }
}

/** Full movie details. Until they arrive, a copy from any cached list stands in (no stats/trailer yet). */
export function useMovie(id: string) {
  const queryClient = useQueryClient()
  return useQuery({
    queryKey: movieKey(id),
    queryFn: () => getMovie(id),
    placeholderData: () => findCachedMovie(queryClient, id),
    staleTime: 60_000,
    retry: (count, error) => getStatus(error) === undefined && count < 1,
  })
}

/** Watchlist / watched / 👍👎. The page updates from the server's answer, which applies the rules. */
export function useUpdateMyStatus(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: Partial<MyStatus>) => updateMyStatus(id, body),
    onSuccess: ({ me, stats }) => {
      queryClient.setQueryData<Movie>(movieKey(id), (old) => (old ? { ...old, me, stats } : old))
      void queryClient.invalidateQueries({ queryKey: ['me'] })
      void queryClient.invalidateQueries({ queryKey: ['trending', 'here'] })
      void queryClient.invalidateQueries({ queryKey: ['movies', 'most-recommended'] })
    },
  })
}
