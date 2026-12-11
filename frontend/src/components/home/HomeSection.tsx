import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, RotateCw } from 'lucide-react'
import { cn } from '../../lib/cn'
import { Reveal, TextReveal } from '../motion'
import { Skeleton } from '../ui'

type HomeSectionProps = {
  eyebrow: string
  title: string
  intro?: ReactNode
  /** Controls next to the title, e.g. a Today / This week toggle. */
  aside?: ReactNode
  seeAll?: { to: string; label: string }
  label: string
  className?: string
  children: ReactNode
}

/** One chapter of the home page: eyebrow, big title, optional controls, then its content. */
export function HomeSection({ eyebrow, title, intro, aside, seeAll, label, className, children }: HomeSectionProps) {
  return (
    <section aria-label={label} className={cn('relative overflow-x-clip py-20 sm:py-28', className)}>
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <Reveal>
              <p className="mb-5 flex items-center gap-4 text-xs font-medium uppercase tracking-[0.35em] text-accent">
                <span className="h-px w-12 bg-accent" /> {eyebrow}
              </p>
            </Reveal>
            <TextReveal text={title} className="text-display font-bold" />
            {intro && (
              <Reveal delay={0.15} className="mt-5 max-w-lg leading-relaxed text-muted">
                {intro}
              </Reveal>
            )}
          </div>
          {(aside || seeAll) && (
            <Reveal delay={0.2} className="flex flex-wrap items-center gap-5">
              {aside}
              {seeAll && (
                <Link to={seeAll.to} className="group flex items-center gap-2 text-sm text-muted transition-colors hover:text-accent">
                  {seeAll.label}
                  <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              )}
            </Reveal>
          )}
        </div>
        {children}
      </div>
    </section>
  )
}

/** A rail that failed to load: says so quietly and offers a retry, without taking the page down. */
export function RailError({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <div className="glass flex flex-wrap items-center justify-between gap-4 rounded-2xl px-6 py-5 text-sm">
      <p className="text-muted">Couldn’t load {what} right now.</p>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-2 font-medium text-accent underline-offset-4 hover:underline"
      >
        <RotateCw className="size-4" /> Try again
      </button>
    </div>
  )
}

export function RailSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="flex gap-5 overflow-hidden" aria-label="Loading">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="w-40 shrink-0 space-y-3 sm:w-48">
          <Skeleton className="aspect-[2/3] rounded-2xl" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      ))}
    </div>
  )
}
