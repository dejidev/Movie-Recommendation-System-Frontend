import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { useInView } from 'motion/react'
import { useMovie } from '../hooks/useMovie'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { usePosterTint } from '../hooks/usePosterTint'
import { getStatus } from '../lib/errors'
import type { Movie } from '../types/api'
import { ActionDock } from '../components/movie/detail/ActionDock'
import { CastRail } from '../components/movie/detail/CastRail'
import { CommunityPulse } from '../components/movie/detail/CommunityPulse'
import { Discussion } from '../components/movie/discussion/Discussion'
import { scrollToElement } from '../lib/lenis'
import { MoreLikeThis } from '../components/movie/detail/MoreLikeThis'
import { MovieHero } from '../components/movie/detail/MovieHero'
import { TheatreMode } from '../components/movie/detail/TheatreMode'
import { TrailerSection } from '../components/movie/detail/TrailerSection'
import { WhereToWatch } from '../components/movie/detail/WhereToWatch'
import { Button, ErrorState, Skeleton } from '../components/ui'
import { ErrorScenePage } from './ErrorScenePage'

export default function MoviePage() {
  const { id = '' } = useParams()
  const { data: movie, error, refetch } = useMovie(id)
  useDocumentTitle(movie?.title)

  if (movie) return <MovieView key={id} movie={movie} routeId={id} />

  if (error) {
    if (getStatus(error) === 404 || getStatus(error) === 400) {
      return (
        <ErrorScenePage
          code="404 · Lost reel"
          title="This film isn’t in our archive"
          description="We couldn’t find a movie at this address. It may have been removed from TMDB, or the link is mistyped."
          actions={
            <Button asChild size="lg">
              <Link to="/movies">Browse films</Link>
            </Button>
          }
        />
      )
    }
    return (
      <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <ErrorState
          title="We couldn’t load this film"
          description="The movie service didn’t answer in time. It usually works on a second try."
          onRetry={() => void refetch()}
        />
      </div>
    )
  }

  return <HeroSkeleton />
}

function MovieView({ movie, routeId }: { movie: Movie; routeId: string }) {
  const heroRef = useRef<HTMLElement>(null)
  const heroInView = useInView(heroRef, { margin: '0px 0px -35% 0px' })
  const [theatre, setTheatre] = useState(false)
  const tint = usePosterTint(movie.posterPath)
  const openTheatre = () => setTheatre(true)
  const [params] = useSearchParams()
  const { hash } = useLocation()
  const linkedId = params.get('comment')

  // Arriving at #discussion (e.g. back from logging in to comment): glide down to it.
  useEffect(() => {
    if (hash !== '#discussion' || linkedId) return
    const t = window.setTimeout(() => {
      const el = document.getElementById('discussion')
      if (el) scrollToElement(el, -120)
    }, 700)
    return () => window.clearTimeout(t)
  }, [hash, linkedId])

  return (
    <div style={{ '--tint': tint } as CSSProperties} className="relative">
      <MovieHero movie={movie} routeId={routeId} tint={tint} onPlayTrailer={openTheatre} heroRef={heroRef} />

      {/* A wash of the film's colour behind everything below the hero */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[100svh] h-[60vh] bg-[radial-gradient(ellipse_at_50%_0%,rgb(var(--tint)/0.08),transparent_70%)]" />

      <div className="relative mx-auto max-w-7xl space-y-28 px-5 pb-32 pt-12 sm:space-y-36 sm:px-8">
        {movie.trailer && <TrailerSection movie={movie} onPlay={openTheatre} />}
        <CommunityPulse stats={movie.stats} />
        <CastRail routeId={routeId} />
        <WhereToWatch routeId={routeId} />
        <Discussion movieId={routeId} title={movie.title} linkedId={linkedId} linkedReplyId={params.get('reply')} />
        <MoreLikeThis movie={movie} />
      </div>

      <ActionDock visible={!heroInView && !theatre} movie={movie} routeId={routeId} onPlayTrailer={openTheatre} />
      <TheatreMode open={theatre} movie={movie} tint={tint} onClose={() => setTheatre(false)} />
    </div>
  )
}

function HeroSkeleton() {
  return (
    <section className="relative -mt-24 flex min-h-[100svh] items-end overflow-hidden" aria-busy aria-label="Loading film">
      <div className="absolute inset-0 animate-pulse bg-[radial-gradient(ellipse_at_70%_30%,rgb(242_181_68/0.06),transparent_60%)]" />
      <div className="relative mx-auto grid w-full max-w-7xl gap-10 px-5 pb-24 pt-32 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)] lg:items-end lg:gap-16">
        <div className="space-y-6">
          <div className="flex gap-2">
            <Skeleton className="h-8 w-20 rounded-full" />
            <Skeleton className="h-8 w-24 rounded-full" />
          </div>
          <Skeleton className="h-20 w-4/5" />
          <Skeleton className="h-14 w-72" />
          <div className="space-y-3">
            <Skeleton className="h-4 w-full max-w-2xl" />
            <Skeleton className="h-4 w-11/12 max-w-2xl" />
            <Skeleton className="h-4 w-2/3 max-w-2xl" />
          </div>
          <div className="flex gap-3">
            <Skeleton className="h-14 w-44 rounded-full" />
            <Skeleton className="h-11 w-36 rounded-full" />
          </div>
        </div>
        <Skeleton className="order-first aspect-[2/3] w-40 rounded-2xl sm:w-52 lg:order-none lg:w-full" />
      </div>
    </section>
  )
}
