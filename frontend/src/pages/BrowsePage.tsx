import { useEffect, useMemo, useRef } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { SearchX, X } from 'lucide-react'
import { getGenres, getMovies } from '../api/movies'
import { getErrorMessage, getStatus } from '../lib/errors'
import { backdropUrl } from '../lib/images'
import { getLenis } from '../lib/lenis'
import { MAX_PAGE, toMovieQuery, useBrowseParams, type BrowseFilters } from '../hooks/useBrowseParams'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { ease } from '../theme/motion'
import { FilterBar } from '../components/browse/FilterBar'
import { MovieGrid, MovieGridSkeleton } from '../components/movie/MovieGrid'
import { CountUp, Reveal, TextReveal } from '../components/motion'
import { Alert, Button, EmptyState, ErrorState, Pagination } from '../components/ui'

const sortHeadlines: Record<BrowseFilters['sort'], string> = {
  popular: 'What everyone’s watching.',
  rating: 'The highest rated films.',
  newest: 'Fresh off the reel.',
}

function headlineFor(f: BrowseFilters) {
  if (f.search.trim()) return `Results for “${f.search.trim()}”`
  if (f.genre && f.year) return `${f.genre} films from ${f.year}.`
  if (f.genre) return `${f.genre} films.`
  if (f.year) return `Films from ${f.year}.`
  return sortHeadlines[f.sort]
}

/** /movies — search and browse every film on TMDB. All state lives in the URL. */
export default function BrowsePage() {
  const { filters: raw, update, clear, activeCount } = useBrowseParams()
  const queryClient = useQueryClient()
  const results = useRef<HTMLElement>(null)

  const genres = useQuery({ queryKey: ['movies', 'genres'], queryFn: getGenres, staleTime: Infinity })
  // Accept any capitalisation in the URL (e.g. links from the landing page), send the canonical name.
  const filters = useMemo(() => {
    const match = genres.data?.find((g) => g.toLowerCase() === raw.genre.toLowerCase())
    return match ? { ...raw, genre: match } : raw
  }, [raw, genres.data])
  const query = useMemo(() => toMovieQuery(filters), [filters])

  const movies = useQuery({
    queryKey: ['movies', 'browse', query],
    queryFn: () => getMovies(query),
    placeholderData: keepPreviousData, // keep showing the last results while the next ones load
    staleTime: 5 * 60_000,
    retry: (count, error) => (getStatus(error) === undefined || getStatus(error) === 502) && count < 1,
  })

  const data = movies.data
  const totalPages = Math.min(data?.pagination.totalPages ?? 0, MAX_PAGE)

  // Warm the next page so "Next" feels instant (TMDB-backed requests take a few seconds).
  useEffect(() => {
    if (!data || movies.isPlaceholderData || query.page! >= totalPages) return
    const next = { ...query, page: query.page! + 1 }
    void queryClient.prefetchQuery({ queryKey: ['movies', 'browse', next], queryFn: () => getMovies(next), staleTime: 5 * 60_000 })
  }, [data, movies.isPlaceholderData, query, totalPages, queryClient])

  const headline = headlineFor(filters)
  useDocumentTitle(filters.search ? `“${filters.search}”` : 'Browse movies')

  function goToPage(page: number) {
    update({ page })
    const el = results.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY - 180
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(top, { duration: 1.1 })
    else window.scrollTo({ top, behavior: 'smooth' })
  }

  const backdrop = backdropUrl(data?.movies.find((m) => m.backdropPath)?.backdropPath, 'w780')
  const searching = !!filters.search.trim()

  return (
    <div className="relative">
      {/* Ambient light from the first result's backdrop */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-24 -z-10 h-[620px] overflow-hidden">
        <AnimatePresence>
          {backdrop && (
            <motion.img
              key={backdrop}
              src={backdrop}
              alt=""
              className="absolute inset-0 size-full scale-110 object-cover blur-3xl"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.28 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.4 }}
            />
          )}
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-b from-bg/40 via-bg/70 to-bg" />
      </div>

      <header className="mx-auto max-w-7xl px-5 pb-10 pt-8 sm:px-8 sm:pt-14">
        <Reveal y={10}>
          <p className="mb-5 flex items-center gap-4 text-xs font-medium uppercase tracking-[0.35em] text-accent">
            <span className="h-px w-12 bg-accent" /> Browse
          </p>
        </Reveal>
        <TextReveal key={headline} as="h1" text={headline} immediate className="max-w-4xl text-display font-bold" />
        <div className="mt-4 h-6 text-sm text-muted">
          {data && !movies.isPlaceholderData && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <CountUp value={data.pagination.total} className="text-fg" /> {searching ? 'matches' : 'films'}
              {totalPages > 1 && ` · page ${filters.page} of ${totalPages.toLocaleString()}`}
            </motion.p>
          )}
        </div>
      </header>

      {/* One wrapper for the bar and results, so the bar stays stuck while scrolling through them */}
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <FilterBar filters={filters} genres={genres.data} activeCount={activeCount} onChange={update} onClear={clear} />
        <ActiveFilters filters={filters} onChange={update} onClear={clear} activeCount={activeCount} />

        <section ref={results} aria-label="Results" aria-busy={movies.isFetching} className="pb-28 pt-8">
        {/* Loading the next set while the previous one stays on screen */}
        <div className="relative mb-6 h-0.5 overflow-hidden rounded-full">
          <AnimatePresence>
            {movies.isFetching && data && (
              <motion.div
                className="absolute inset-y-0 w-1/3 rounded-full bg-gradient-to-r from-transparent via-accent to-transparent"
                initial={{ x: '-100%', opacity: 0 }}
                animate={{ x: '300%', opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ x: { duration: 1.1, repeat: Infinity, ease: 'easeInOut' } }}
              />
            )}
          </AnimatePresence>
        </div>

        {searching && filters.genre && (
          <div className="mb-6">
            <Alert tone="info">
              With a search, the genre filter narrows each page of results, so some pages may show fewer films.
            </Alert>
          </div>
        )}

        {movies.isPending ? (
          <MovieGridSkeleton />
        ) : movies.isError && !movies.isPlaceholderData ? (
          getStatus(movies.error) === 400 ? (
            <EmptyState
              icon={<SearchX />}
              title="That filter isn’t valid"
              description={getErrorMessage(movies.error)}
              action={<Button variant="secondary" onClick={clear}>Clear filters</Button>}
            />
          ) : (
            <ErrorState description={getErrorMessage(movies.error)} onRetry={() => movies.refetch()} />
          )
        ) : data && data.movies.length === 0 ? (
          <EmptyState
            icon={<SearchX />}
            title="No films match"
            description={searching ? 'Check the spelling, or try a shorter title.' : 'Try a different genre or year.'}
            action={
              activeCount > 0 && (
                <Button variant="secondary" onClick={clear}>
                  Clear filters
                </Button>
              )
            }
          />
        ) : data ? (
          <motion.div
            animate={{ opacity: movies.isPlaceholderData ? 0.45 : 1, filter: movies.isPlaceholderData ? 'saturate(0.4)' : 'saturate(1)' }}
            transition={{ duration: 0.3, ease: ease.out }}
          >
            <MovieGrid movies={data.movies} resultKey={JSON.stringify(query)} />
          </motion.div>
        ) : null}

        {totalPages > 1 && (
          <Pagination className="mt-16" page={filters.page} totalPages={totalPages} onPageChange={goToPage} />
        )}
        </section>
      </div>
    </div>
  )
}

/** Removable chips for each active filter. */
function ActiveFilters({
  filters,
  onChange,
  onClear,
  activeCount,
}: {
  filters: BrowseFilters
  onChange: (patch: Partial<BrowseFilters>) => void
  onClear: () => void
  activeCount: number
}) {
  const chips = [
    filters.search && { key: 'search', label: `“${filters.search}”`, clear: () => onChange({ search: '' }) },
    filters.genre && { key: 'genre', label: filters.genre, clear: () => onChange({ genre: '' }) },
    filters.year && { key: 'year', label: String(filters.year), clear: () => onChange({ year: null }) },
    filters.sort !== 'popular' &&
      !filters.search && { key: 'sort', label: filters.sort === 'rating' ? 'Top rated' : 'Newest', clear: () => onChange({ sort: 'popular' }) },
  ].filter(Boolean) as { key: string; label: string; clear: () => void }[]

  return (
    <motion.div layout className="mt-4 flex min-h-8 flex-wrap items-center gap-2">
      <AnimatePresence mode="popLayout">
        {chips.map((c) => (
          <motion.button
            key={c.key}
            layout
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={c.clear}
            className="group flex h-8 items-center gap-2 rounded-full border border-accent/30 bg-accent/10 pl-3.5 pr-2 text-xs font-medium text-accent transition hover:bg-accent/20"
            aria-label={`Remove filter ${c.label}`}
          >
            {c.label}
            <X className="size-3.5 opacity-60 transition group-hover:opacity-100" />
          </motion.button>
        ))}
        {activeCount > 1 && (
          <motion.button
            key="clear-all"
            layout
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClear}
            className="h-8 px-2 text-xs text-muted underline-offset-4 hover:text-fg hover:underline"
          >
            Clear all
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
