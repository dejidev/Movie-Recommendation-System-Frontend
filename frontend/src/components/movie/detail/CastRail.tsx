import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'motion/react'
import { getCast } from '../../../api/movies'
import { cn } from '../../../lib/cn'
import { profileUrl } from '../../../lib/images'
import { ease } from '../../../theme/motion'
import type { CastMember } from '../../../types/api'
import { Skeleton } from '../../ui'
import { Rail } from '../Rail'
import { SectionHeading } from './SectionHeading'

/** The people on screen: portraits that warm from black-and-white to colour as you hover. */
export function CastRail({ routeId }: { routeId: string }) {
  const { data: cast, isPending, isError } = useQuery({
    queryKey: ['movie', routeId, 'cast'],
    queryFn: () => getCast(routeId),
    staleTime: 10 * 60_000,
  })

  if (isError || (cast && cast.length === 0)) return null

  return (
    <section>
      <SectionHeading eyebrow="Starring" title="Top billed cast" />
      {isPending ? (
        <div className="flex gap-5 overflow-hidden">
          {Array.from({ length: 7 }, (_, i) => (
            <div key={i} className="w-36 shrink-0 space-y-3 sm:w-40">
              <Skeleton className="aspect-[3/4] rounded-2xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      ) : (
        <Rail label="Cast" arrowTop="38%">
          {cast.slice(0, 20).map((person, i) => (
            <motion.li
              key={`${person.name}-${i}`}
              className="w-36 shrink-0 snap-start sm:w-40"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, delay: Math.min(i, 8) * 0.05, ease: ease.cinematic }}
            >
              <CastCard person={person} />
            </motion.li>
          ))}
        </Rail>
      )}
    </section>
  )
}

function CastCard({ person }: { person: CastMember }) {
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const src = profileUrl(person.profilePath)

  return (
    <div className="group select-none">
      <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-line bg-surface-2 shadow-panel transition-[box-shadow,border-color] duration-500 group-hover:border-accent/30 group-hover:shadow-glow">
        {src && !failed ? (
          <img
            src={src}
            alt={person.name}
            loading="lazy"
            draggable={false}
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            className={cn(
              'size-full object-cover grayscale-[85%] transition duration-700 ease-[var(--ease-cinematic)] group-hover:scale-105 group-hover:grayscale-0',
              loaded ? 'opacity-100' : 'opacity-0',
            )}
          />
        ) : (
          <Initials name={person.name} />
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/70 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      </div>
      <p className="mt-3 line-clamp-1 text-sm font-medium transition-colors group-hover:text-accent">{person.name}</p>
      {person.character && <p className="mt-0.5 line-clamp-1 text-xs text-subtle">{person.character}</p>}
    </div>
  )
}

function Initials({ name }: { name: string }) {
  const letters = name
    .split(/\s+/)
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()
  return (
    <div className="grid size-full place-items-center bg-[radial-gradient(circle_at_30%_20%,rgb(var(--tint,242_181_68)/0.25),transparent_70%)]">
      <span className="font-display text-3xl font-semibold text-fg/40">{letters}</span>
    </div>
  )
}
