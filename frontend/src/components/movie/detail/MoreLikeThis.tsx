import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { getMovies } from '../../../api/movies'
import type { Movie } from '../../../types/api'
import { Skeleton } from '../../ui'
import { MovieCard } from '../MovieCard'
import { Rail } from '../Rail'
import { SectionHeading } from './SectionHeading'

/** Popular films sharing this one's first genre. */
export function MoreLikeThis({ movie }: { movie: Movie }) {
  const genre = movie.genres[0]
  const query = { genre, sort: 'popular' as const }
  const { data, isPending } = useQuery({
    queryKey: ['movies', 'browse', query],
    queryFn: () => getMovies(query),
    enabled: !!genre,
    staleTime: 5 * 60_000,
  })

  if (!genre) return null
  const movies = data?.movies.filter((m) => m.tmdbId !== movie.tmdbId).slice(0, 16) ?? []
  if (!isPending && movies.length === 0) return null

  return (
    <section>
      <SectionHeading
        eyebrow="More like this"
        title={`More ${genre.toLowerCase()} to explore`}
        aside={
          <Link
            to={`/movies?genre=${encodeURIComponent(genre)}`}
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-accent"
          >
            See all <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        }
      />
      {isPending ? (
        <div className="flex gap-5 overflow-hidden">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="w-40 shrink-0 space-y-3 sm:w-48">
              <Skeleton className="aspect-[2/3] rounded-2xl" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          ))}
        </div>
      ) : (
        <Rail label={`More ${genre} films`} arrowTop="42%">
          {movies.map((m) => (
            <li key={m.id} className="w-40 shrink-0 snap-start sm:w-48">
              <MovieCard movie={m} />
            </li>
          ))}
        </Rail>
      )}
    </section>
  )
}
