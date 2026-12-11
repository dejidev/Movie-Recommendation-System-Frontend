import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Bookmark, Compass, Eye, Flame } from 'lucide-react'
import type { MyList } from '../api/me'
import { useAuth } from '../auth/useAuth'
import { PageHeader } from '../components/layout/PageHeader'
import { ListCard } from '../components/lists/ListCard'
import { MovieGridSkeleton } from '../components/movie/MovieGrid'
import { Button, ErrorState } from '../components/ui'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { flattenMovies, useMyList } from '../hooks/useMyList'
import { cn } from '../lib/cn'
import { ease, spring } from '../theme/motion'

const COPY: Record<MyList, { title: string; intro: string }> = {
  watchlist: { title: 'Your watchlist', intro: 'Films you’ve saved for later. Mark one as watched when you’ve seen it, and it moves across.' },
  watched: { title: 'Films you’ve watched', intro: 'Everything you’ve seen, with your verdict. Change your 👍 / 👎 any time.' },
}

/** /me/watchlist and /me/watched: my personal collection, as two tabs of one page. */
export default function MyListsPage() {
  const { pathname } = useLocation()
  const list: MyList = pathname.startsWith('/me/watched') ? 'watched' : 'watchlist'
  const { user } = useAuth()
  const watchlist = useMyList('watchlist')
  const watched = useMyList('watched')
  const active = list === 'watchlist' ? watchlist : watched
  useDocumentTitle(COPY[list].title)

  const count = (q: typeof watchlist) => q.data?.pages[0]?.pagination.total

  return (
    <div className="pb-32">
      <PageHeader
        eyebrow={user?.name ? `${user.name.split(' ')[0]}’s collection` : 'Your collection'}
        title={COPY[list].title}
        intro={COPY[list].intro}
        glow={list === 'watchlist' ? 'accent' : 'cool'}
      >
        <nav aria-label="Your lists" className="glass flex w-fit rounded-full p-1">
          <ListTab to="/me/watchlist" active={list === 'watchlist'} icon={<Bookmark />} label="Watchlist" count={count(watchlist)} />
          <ListTab to="/me/watched" active={list === 'watched'} icon={<Eye />} label="Watched" count={count(watched)} />
        </nav>
      </PageHeader>

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={list}
            initial={{ opacity: 0, x: list === 'watched' ? 40 : -40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: list === 'watched' ? -40 : 40 }}
            transition={{ duration: 0.45, ease: ease.cinematic }}
          >
            {active.isPending ? (
              <MovieGridSkeleton count={10} />
            ) : active.isError ? (
              <ErrorState title="Couldn’t load your list" onRetry={() => void active.refetch()} />
            ) : (
              <ListGrid list={list} query={active} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

function ListTab({ to, active, icon, label, count }: { to: string; active: boolean; icon: ReactNode; label: string; count?: number }) {
  return (
    <Link
      to={to}
      replace
      aria-current={active ? 'page' : undefined}
      className={cn(
        'relative inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors [&_svg]:size-4',
        active ? 'text-accent-ink' : 'text-muted hover:text-fg',
      )}
    >
      {active && <motion.span layoutId="my-list-tab" className="absolute inset-0 rounded-full bg-accent shadow-glow" transition={spring.snappy} />}
      <span className="relative flex items-center gap-2">
        {icon}
        {label}
        {count !== undefined && (
          <span className={cn('rounded-full px-1.5 py-0.5 text-[11px] tabular-nums', active ? 'bg-black/15' : 'bg-white/10')}>{count}</span>
        )}
      </span>
    </Link>
  )
}

function ListGrid({ list, query }: { list: MyList; query: ReturnType<typeof useMyList> }) {
  const movies = flattenMovies(query.data)
  if (movies.length === 0) return <EmptyList list={list} />

  return (
    <>
      <motion.ul layout className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6 md:grid-cols-4 xl:grid-cols-5">
        <AnimatePresence initial={false} mode="popLayout">
          {movies.map((m, i) => (
            <motion.li
              key={m.id}
              layout
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.6, delay: Math.min(i, 10) * 0.04, ease: ease.cinematic } }}
              exit={{ opacity: 0, scale: 0.8, filter: 'blur(8px)', transition: { duration: 0.35, ease: ease.smooth } }}
              transition={{ layout: { duration: 0.5, ease: ease.cinematic } }}
            >
              <ListCard movie={m} list={list} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      {query.hasNextPage && (
        <div className="mt-14 flex justify-center">
          <Button variant="secondary" size="lg" loading={query.isFetchingNextPage} onClick={() => void query.fetchNextPage()}>
            Show more
          </Button>
        </div>
      )}
    </>
  )
}

function EmptyList({ list }: { list: MyList }) {
  const Icon = list === 'watchlist' ? Bookmark : Eye
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: ease.cinematic }}
      className="glass relative flex flex-col items-center overflow-hidden rounded-[2rem] px-6 py-20 text-center"
    >
      <div className={cn('pointer-events-none absolute -top-24 size-80 rounded-full blur-3xl', list === 'watchlist' ? 'bg-accent/10' : 'bg-cool/10')} />
      {/* Three ghost posters fanning out behind the icon */}
      <div aria-hidden className="relative h-32 w-48">
        {[-14, 0, 14].map((r, i) => (
          <motion.span
            key={r}
            className="absolute left-[calc(50%-2.75rem)] top-0 h-32 w-[5.5rem] rounded-xl border border-line bg-gradient-to-b from-white/[0.07] to-white/[0.02]"
            initial={{ rotate: 0, y: 10, opacity: 0 }}
            animate={{ rotate: r, x: r * 2.4, y: i === 1 ? -6 : 4, opacity: 1 }}
            transition={{ duration: 1, delay: 0.2 + i * 0.08, ease: ease.cinematic }}
            style={{ transformOrigin: '50% 120%' }}
          />
        ))}
        <span className="absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl border border-accent/30 bg-bg/80 text-accent shadow-glow backdrop-blur">
          <Icon className="size-6" />
        </span>
      </div>
      <p className="relative mt-8 font-display text-2xl font-semibold">
        {list === 'watchlist' ? 'Nothing saved yet' : 'No films marked as watched'}
      </p>
      <p className="relative mt-2 max-w-md text-sm text-muted">
        {list === 'watchlist'
          ? 'Tap “Watchlist” on any film to keep it here for movie night.'
          : 'When you’ve seen a film, mark it watched and give it a 👍 or 👎. It helps the whole community.'}
      </p>
      <div className="relative mt-7 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link to="/movies">
            <Compass /> Browse films
          </Link>
        </Button>
        <Button asChild variant="secondary">
          <Link to="/trending">
            <Flame /> See what’s trending
          </Link>
        </Button>
      </div>
    </motion.div>
  )
}
