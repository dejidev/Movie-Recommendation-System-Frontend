import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Dialog } from 'radix-ui'
import { AnimatePresence, motion } from 'motion/react'
import { CalendarDays, Search, SlidersHorizontal, X } from 'lucide-react'
import { cn } from '../../lib/cn'
import { getLenis } from '../../lib/lenis'
import { MAX_YEAR, MIN_YEAR, type BrowseFilters } from '../../hooks/useBrowseParams'
import { useHideOnScroll } from '../../hooks/useHideOnScroll'
import { ease } from '../../theme/motion'
import type { MovieSort } from '../../types/api'
import { Button, Input, Select, Tabs, TabsList, TabsTrigger, Tooltip } from '../ui'

export type FilterBarProps = {
  filters: BrowseFilters
  genres: string[] | undefined
  activeCount: number
  onChange: (patch: Partial<BrowseFilters>, options?: { replace?: boolean }) => void
  onClear: () => void
}

const sorts: { value: MovieSort; label: string }[] = [
  { value: 'popular', label: 'Popular' },
  { value: 'rating', label: 'Top rated' },
  { value: 'newest', label: 'Newest' },
]

/** Sticky glass filter bar. On phones, genre/year/sort move into a bottom sheet. */
export function FilterBar(props: FilterBarProps) {
  const { filters, onChange, activeCount } = props
  const { hidden } = useHideOnScroll()
  const [sheetOpen, setSheetOpen] = useState(false)

  return (
    <motion.div
      className="sticky z-40"
      animate={{ top: hidden ? 12 : 92 }}
      transition={{ duration: 0.5, ease: ease.cinematic }}
    >
      <div className="glass flex items-center gap-2 rounded-2xl p-2 shadow-panel">
        <SearchField value={filters.search} onCommit={(search) => onChange({ search }, { replace: true })} />
        <div className="hidden items-center gap-2 lg:flex">
          <GenreSelect {...props} className="w-44" />
          <YearField value={filters.year} onCommit={(year) => onChange({ year })} className="w-28" />
          <SortTabs filters={filters} onChange={onChange} />
        </div>
        <Button variant="secondary" className="relative h-11 shrink-0 px-4 lg:hidden" onClick={() => setSheetOpen(true)}>
          <SlidersHorizontal /> <span className="hidden sm:inline">Filters</span>
          {activeCount > 0 && (
            <span className="grid size-5 place-items-center rounded-full bg-accent text-[10px] font-semibold text-accent-ink">{activeCount}</span>
          )}
        </Button>
      </div>
      <FilterSheet open={sheetOpen} onOpenChange={setSheetOpen} {...props} />
    </motion.div>
  )
}

// ---------- Fields ----------

/** Search box that updates the URL shortly after typing stops (or on Enter). */
function SearchField({ value, onCommit }: { value: string; onCommit: (value: string) => void }) {
  const [text, setText] = useState(value)
  const [synced, setSynced] = useState(value)
  // The URL changed from elsewhere (quick search, Back button): show it.
  if (value !== synced) {
    setSynced(value)
    setText(value)
  }

  const timer = useRef<number | undefined>(undefined)
  const commit = useRef(onCommit)
  useEffect(() => {
    commit.current = onCommit
  })
  useEffect(() => () => window.clearTimeout(timer.current), [])

  function schedule(next: string, delay = 450) {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => commit.current(next), delay)
  }

  return (
    <div className="relative min-w-0 flex-1">
      <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-subtle" />
      <input
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          schedule(e.target.value)
        }}
        onKeyDown={(e) => e.key === 'Enter' && schedule(text, 0)}
        maxLength={100}
        placeholder="Search every film by title…"
        aria-label="Search movies by title"
        className="h-11 w-full rounded-xl bg-white/[0.03] pl-11 pr-10 text-sm outline-none transition placeholder:text-subtle focus:bg-white/[0.06] focus-visible:outline-none"
      />
      <AnimatePresence>
        {text && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => {
              setText('')
              schedule('', 0)
            }}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-lg text-subtle transition hover:bg-white/5 hover:text-fg"
          >
            <X className="size-3.5" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}

function GenreSelect({ filters, genres, onChange, className }: FilterBarProps & { className?: string }) {
  const options = genres ?? (filters.genre ? [filters.genre] : [])
  return (
    <div className={className}>
      <Select
        aria-label="Genre"
        value={options.find((g) => g.toLowerCase() === filters.genre.toLowerCase()) ?? ''}
        onChange={(e) => onChange({ genre: e.target.value })}
        className="h-11"
      >
        <option value="">All genres</option>
        {options.map((g) => (
          <option key={g} value={g}>
            {g}
          </option>
        ))}
      </Select>
    </div>
  )
}

/** Release year: applied on Enter or when leaving the field, if it's a sensible year. */
function YearField({ value, onCommit, className }: { value: number | null; onCommit: (year: number | null) => void; className?: string }) {
  const [text, setText] = useState(value ? String(value) : '')
  const [synced, setSynced] = useState(value)
  const [invalid, setInvalid] = useState(false)
  if (value !== synced) {
    setSynced(value)
    setText(value ? String(value) : '')
    setInvalid(false)
  }

  function apply() {
    const trimmed = text.trim()
    if (!trimmed) {
      setInvalid(false)
      if (value !== null) onCommit(null)
      return
    }
    const year = Number(trimmed)
    const ok = Number.isInteger(year) && year >= MIN_YEAR && year <= MAX_YEAR
    setInvalid(!ok)
    if (ok && year !== value) onCommit(year)
  }

  return (
    <Tooltip content={invalid ? `Enter a year between ${MIN_YEAR} and ${MAX_YEAR}` : 'Release year'}>
      <div className={className}>
        <Input
          aria-label="Release year"
          inputMode="numeric"
          placeholder="Year"
          icon={<CalendarDays />}
          value={text}
          maxLength={4}
          onChange={(e) => setText(e.target.value.replace(/\D/g, ''))}
          onBlur={apply}
          onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => e.key === 'Enter' && apply()}
          className={cn('h-11', invalid && 'border-danger/60 focus:border-danger')}
          aria-invalid={invalid || undefined}
        />
      </div>
    </Tooltip>
  )
}

function SortTabs({ filters, onChange }: Pick<FilterBarProps, 'filters' | 'onChange'>) {
  const searching = !!filters.search.trim()
  const tabs = (
    <Tabs value={searching ? '' : filters.sort} onValueChange={(v) => onChange({ sort: v as MovieSort })}>
      <TabsList label="Sort by" className="bg-transparent p-0.5">
        {sorts.map((s) => (
          <TabsTrigger key={s.value} value={s.value} disabled={searching}>
            {s.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
  return searching ? (
    <Tooltip content="Search results are ordered by relevance">
      <div>{tabs}</div>
    </Tooltip>
  ) : (
    tabs
  )
}

// ---------- Phone sheet ----------

function FilterSheet({ open, onOpenChange, ...props }: FilterBarProps & { open: boolean; onOpenChange: (open: boolean) => void }) {
  useEffect(() => {
    if (!open) return
    getLenis()?.stop()
    return () => getLenis()?.start()
  }, [open])

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount aria-describedby={undefined}>
              <motion.div
                data-lenis-prevent
                className="glass-strong fixed inset-x-0 bottom-0 z-[60] max-h-[85dvh] overflow-y-auto rounded-t-[2rem] px-5 pb-8 pt-3 shadow-panel"
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ duration: 0.5, ease: ease.cinematic }}
                drag="y"
                dragConstraints={{ top: 0, bottom: 0 }}
                dragElastic={{ top: 0, bottom: 0.6 }}
                onDragEnd={(_, info) => info.offset.y > 120 && onOpenChange(false)}
              >
                <div className="mx-auto mb-5 h-1.5 w-12 rounded-full bg-white/20" />
                <Dialog.Title className="mb-6 font-display text-2xl font-semibold">Filters</Dialog.Title>
                <div className="space-y-6">
                  <div>
                    <p className="mb-2 text-sm font-medium">Genre</p>
                    <GenreSelect {...props} />
                  </div>
                  <div>
                    <p className="mb-2 text-sm font-medium">Release year</p>
                    <YearField value={props.filters.year} onCommit={(year) => props.onChange({ year })} />
                  </div>
                  <div>
                    <p className="mb-2 text-sm font-medium">Sort by</p>
                    <SortTabs filters={props.filters} onChange={props.onChange} />
                    {props.filters.search && <p className="mt-2 text-xs text-subtle">Search results are ordered by relevance.</p>}
                  </div>
                </div>
                <div className="mt-8 flex gap-3">
                  <Button variant="ghost" className="flex-1" onClick={props.onClear} disabled={props.activeCount === 0}>
                    Clear all
                  </Button>
                  <Button className="flex-1" onClick={() => onOpenChange(false)}>
                    Show results
                  </Button>
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  )
}
