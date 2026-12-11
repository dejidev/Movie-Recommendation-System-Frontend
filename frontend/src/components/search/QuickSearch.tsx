import { useEffect, useId, useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Dialog } from 'radix-ui'
import { AnimatePresence, motion } from 'motion/react'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, CornerDownLeft, Film, Search, Star, X } from 'lucide-react'
import { getMovies } from '../../api/movies'
import { cn } from '../../lib/cn'
import { getErrorMessage } from '../../lib/errors'
import { posterUrl } from '../../lib/images'
import { getLenis } from '../../lib/lenis'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { duration, ease } from '../../theme/motion'
import type { Movie } from '../../types/api'
import { Skeleton } from '../ui'

const MAX_RESULTS = 8
const suggestions = ['Inception', 'Spirited Away', 'The Godfather', 'Dune', 'Parasite']

type QuickSearchProps = { open: boolean; onOpenChange: (open: boolean) => void }

/** Full-screen glass search with live results and keyboard navigation. */
export function QuickSearch({ open, onOpenChange }: QuickSearchProps) {
  const navigate = useNavigate()
  const listId = useId()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const term = useDebouncedValue(query.trim(), 300)

  useEffect(() => {
    if (!open) return
    getLenis()?.stop()
    return () => getLenis()?.start()
  }, [open])

  const results = useQuery({
    queryKey: ['movies', 'search', term],
    queryFn: () => getMovies({ search: term, page: 1 }),
    enabled: open && term.length >= 2,
    staleTime: 60_000,
    retry: false,
  })
  const movies = results.data?.movies.slice(0, MAX_RESULTS) ?? []
  const total = results.data?.pagination.total ?? 0

  // Reset the highlighted row when the results change.
  const [lastTerm, setLastTerm] = useState(term)
  if (term !== lastTerm) {
    setLastTerm(term)
    setActive(0)
  }

  function close() {
    onOpenChange(false)
  }

  function go(path: string) {
    close()
    setQuery('')
    navigate(path)
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    const count = movies.length + (movies.length ? 1 : 0) // + "see all"
    if (e.key === 'ArrowDown' && count) {
      e.preventDefault()
      setActive((a) => (a + 1) % count)
    } else if (e.key === 'ArrowUp' && count) {
      e.preventDefault()
      setActive((a) => (a - 1 + count) % count)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (movies[active]) go(`/movies/${movies[active].tmdbId}`)
      else if (query.trim()) go(`/movies?search=${encodeURIComponent(query.trim())}`)
    }
  }

  const showResults = term.length >= 2

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-md"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: duration.base }}
              />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount aria-describedby={undefined}>
              <motion.div
                data-lenis-prevent
                className="fixed inset-x-3 top-[8vh] z-[70] mx-auto flex max-h-[80dvh] max-w-2xl flex-col overflow-hidden rounded-3xl glass-strong shadow-panel sm:top-[12vh]"
                initial={{ opacity: 0, y: -16, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.98 }}
                transition={{ duration: duration.base, ease: ease.cinematic }}
              >
                <Dialog.Title className="sr-only">Search movies</Dialog.Title>
                <div className="flex items-center gap-3 border-b border-line px-5">
                  <Search className="size-5 shrink-0 text-accent" />
                  <input
                    autoFocus
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={onKeyDown}
                    placeholder="Search every film on TMDB…"
                    maxLength={100}
                    role="combobox"
                    aria-expanded={showResults}
                    aria-controls={listId}
                    aria-activedescendant={movies[active] ? `${listId}-${active}` : undefined}
                    aria-autocomplete="list"
                    className="h-16 flex-1 bg-transparent text-lg outline-none placeholder:text-subtle focus-visible:outline-none"
                  />
                  {results.isFetching && <span className="size-4 animate-spin rounded-full border-2 border-accent/30 border-t-accent" />}
                  <Dialog.Close className="rounded-lg p-1.5 text-subtle transition hover:bg-white/5 hover:text-fg" aria-label="Close search">
                    <X className="size-4" />
                  </Dialog.Close>
                </div>

                <div className="flex-1 overflow-y-auto p-2">
                  {!showResults ? (
                    <div className="p-4">
                      <p className="mb-3 text-xs uppercase tracking-[0.25em] text-subtle">Try</p>
                      <div className="flex flex-wrap gap-2">
                        {suggestions.map((s) => (
                          <button
                            key={s}
                            onClick={() => setQuery(s)}
                            className="rounded-full border border-line px-3.5 py-1.5 text-sm text-muted transition hover:border-accent/50 hover:text-accent"
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : results.isError ? (
                    <p className="p-6 text-center text-sm text-danger">{getErrorMessage(results.error)}</p>
                  ) : results.isPending ? (
                    <div className="space-y-1 p-2">
                      {Array.from({ length: 4 }, (_, i) => (
                        <div key={i} className="flex items-center gap-4 p-2">
                          <Skeleton className="h-16 w-11 rounded-lg" />
                          <div className="flex-1 space-y-2">
                            <Skeleton className="h-4 w-1/2" />
                            <Skeleton className="h-3 w-1/4" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : movies.length === 0 ? (
                    <p className="p-8 text-center text-sm text-muted">
                      No films match “<span className="text-fg">{term}</span>”.
                    </p>
                  ) : (
                    <ul id={listId} role="listbox" aria-label="Results">
                      {movies.map((m, i) => (
                        <ResultRow
                          key={m.id}
                          id={`${listId}-${i}`}
                          movie={m}
                          index={i}
                          active={i === active}
                          onHover={() => setActive(i)}
                          onSelect={() => go(`/movies/${m.tmdbId}`)}
                        />
                      ))}
                      <li
                        role="option"
                        aria-selected={active === movies.length}
                        onMouseEnter={() => setActive(movies.length)}
                        onClick={() => go(`/movies?search=${encodeURIComponent(term)}`)}
                        className={cn(
                          'mt-1 flex cursor-pointer items-center justify-between rounded-xl px-4 py-3 text-sm transition-colors',
                          active === movies.length ? 'bg-white/[0.06] text-accent' : 'text-muted',
                        )}
                      >
                        See all {total.toLocaleString()} results <ArrowRight className="size-4" />
                      </li>
                    </ul>
                  )}
                </div>

                <div className="hidden items-center gap-4 border-t border-line px-5 py-3 text-xs text-subtle sm:flex">
                  <span className="flex items-center gap-1.5"><kbd className="rounded border border-line px-1">↑</kbd><kbd className="rounded border border-line px-1">↓</kbd> navigate</span>
                  <span className="flex items-center gap-1.5"><kbd className="rounded border border-line px-1"><CornerDownLeft className="size-3" /></kbd> open</span>
                  <span className="flex items-center gap-1.5"><kbd className="rounded border border-line px-1">esc</kbd> close</span>
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  )
}

type ResultRowProps = { id: string; movie: Movie; index: number; active: boolean; onHover: () => void; onSelect: () => void }

function ResultRow({ id, movie, index, active, onHover, onSelect }: ResultRowProps) {
  const poster = posterUrl(movie.posterPath, 'w185')
  return (
    <motion.li
      id={id}
      role="option"
      aria-selected={active}
      onMouseEnter={onHover}
      onClick={onSelect}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03, duration: 0.3, ease: ease.out }}
      className={cn(
        'relative flex cursor-pointer items-center gap-4 rounded-xl p-2 pr-4 transition-colors',
        active ? 'bg-white/[0.06]' : 'hover:bg-white/[0.03]',
      )}
    >
      {active && <motion.span layoutId="qs-active" className="absolute inset-y-3 left-0 w-0.5 rounded-full bg-accent" />}
      {poster ? (
        <img src={poster} alt="" loading="lazy" className="h-16 w-11 shrink-0 rounded-lg object-cover" />
      ) : (
        <span className="grid h-16 w-11 shrink-0 place-items-center rounded-lg bg-surface-3 text-subtle">
          <Film className="size-4" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className={cn('truncate font-medium', active && 'text-accent')}>{movie.title}</p>
        <p className="mt-1 flex items-center gap-3 text-xs text-subtle">
          {movie.releaseDate?.slice(0, 4) ?? 'TBA'}
          {movie.tmdbRating != null && movie.tmdbRating > 0 && (
            <span className="flex items-center gap-1">
              <Star className="size-3 fill-accent text-accent" /> {movie.tmdbRating.toFixed(1)}
            </span>
          )}
          {movie.genres.slice(0, 2).join(' · ')}
        </p>
      </div>
    </motion.li>
  )
}
