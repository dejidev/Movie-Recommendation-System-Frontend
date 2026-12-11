import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { MovieQuery, MovieSort } from '../types/api'

export type BrowseFilters = {
  search: string
  genre: string
  year: number | null
  sort: MovieSort
  page: number
}

export const MIN_YEAR = 1874
export const MAX_YEAR = new Date().getFullYear() + 5
export const MAX_PAGE = 500
const SORTS: MovieSort[] = ['popular', 'rating', 'newest']

function parse(params: URLSearchParams): BrowseFilters {
  const year = Number(params.get('year'))
  const page = Number(params.get('page'))
  const sort = params.get('sort') as MovieSort
  return {
    search: (params.get('search') ?? '').slice(0, 100),
    genre: params.get('genre') ?? '',
    year: Number.isInteger(year) && year >= MIN_YEAR && year <= MAX_YEAR ? year : null,
    sort: SORTS.includes(sort) ? sort : 'popular',
    page: Number.isInteger(page) && page >= 1 && page <= MAX_PAGE ? page : 1,
  }
}

function serialize(f: BrowseFilters) {
  const out = new URLSearchParams()
  if (f.search.trim()) out.set('search', f.search.trim())
  if (f.genre) out.set('genre', f.genre)
  if (f.year) out.set('year', String(f.year))
  if (f.sort !== 'popular') out.set('sort', f.sort)
  if (f.page > 1) out.set('page', String(f.page))
  return out
}

/** The API query for these filters. `sort` is dropped while searching (the API ignores it). */
export function toMovieQuery(f: BrowseFilters): MovieQuery {
  return {
    search: f.search.trim() || undefined,
    genre: f.genre || undefined,
    year: f.year ?? undefined,
    sort: f.search.trim() || f.sort === 'popular' ? undefined : f.sort,
    page: f.page,
  }
}

/** Browse filters live in the URL, so results are shareable and Back works. */
export function useBrowseParams() {
  const [params, setParams] = useSearchParams()
  const filters = useMemo(() => parse(params), [params])

  /** Change some filters. Anything but a page change goes back to page 1. */
  const update = useCallback(
    (patch: Partial<BrowseFilters>, options?: { replace?: boolean }) => {
      const next = { ...filters, ...patch }
      if (!('page' in patch)) next.page = 1
      setParams(serialize(next), { replace: options?.replace })
    },
    [filters, setParams],
  )

  const clear = useCallback(() => setParams(new URLSearchParams()), [setParams])

  const activeCount = (filters.search ? 1 : 0) + (filters.genre ? 1 : 0) + (filters.year ? 1 : 0) + (filters.sort !== 'popular' ? 1 : 0)

  return { filters, update, clear, activeCount }
}
