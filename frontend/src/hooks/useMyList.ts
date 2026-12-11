import { useInfiniteQuery, useQueryClient, type InfiniteData } from '@tanstack/react-query'
import { getMyList, type MyList } from '../api/me'
import type { Movie, MoviesPage, MyStatus } from '../types/api'

export const myListKey = (list: MyList) => ['me', list] as const

export function useMyList(list: MyList) {
  return useInfiniteQuery({
    queryKey: myListKey(list),
    queryFn: ({ pageParam }) => getMyList(list, pageParam),
    initialPageParam: 1,
    getNextPageParam: (last: MoviesPage) => (last.pagination.page < last.pagination.totalPages ? last.pagination.page + 1 : undefined),
    staleTime: 30_000,
  })
}

export function flattenMovies(data: InfiniteData<MoviesPage> | undefined) {
  const seen = new Set<string>()
  const out: Movie[] = []
  for (const page of data?.pages ?? []) {
    for (const m of page.movies) {
      if (seen.has(m.id)) continue
      seen.add(m.id)
      out.push(m)
    }
  }
  return out
}

const belongs = (list: MyList, me: MyStatus) => (list === 'watchlist' ? me.inWatchlist : me.watched)

/**
 * After a change on a list page: drop the film from lists it no longer belongs to (so it animates out
 * straight away) and update its status in the rest. The server refetch that follows confirms it.
 */
export function useApplyStatusToLists() {
  const queryClient = useQueryClient()
  return (tmdbId: number, me: MyStatus) => {
    for (const list of ['watchlist', 'watched'] as const) {
      queryClient.setQueryData<InfiniteData<MoviesPage>>(myListKey(list), (data) => {
        if (!data) return data
        const keep = belongs(list, me)
        const had = data.pages.some((p) => p.movies.some((m) => m.tmdbId === tmdbId))
        return {
          ...data,
          pages: data.pages.map((p) => ({
            ...p,
            movies: keep ? p.movies.map((m) => (m.tmdbId === tmdbId ? { ...m, me } : m)) : p.movies.filter((m) => m.tmdbId !== tmdbId),
            pagination: !keep && had ? { ...p.pagination, total: Math.max(0, p.pagination.total - 1) } : p.pagination,
          })),
        }
      })
    }
  }
}
