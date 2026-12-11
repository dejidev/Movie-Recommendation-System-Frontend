import type { CSSProperties } from 'react'
import { cn } from '../../lib/cn'
import { posterArtDataUrl, samplePosters, type LandingPoster } from '../../lib/posterArt'

/** Columns of posters drifting up and down: the mobile backdrop and the no-3D fallback. */
export function PosterWall({ posters, className }: { posters: LandingPoster[] | null; className?: string }) {
  const list = posters?.length ? posters : samplePosters
  const columns = [0, 1, 2, 3].map((c) => list.filter((_, i) => i % 4 === c).concat(list.slice(0, 2)))

  return (
    <div aria-hidden className={cn('absolute inset-0 flex justify-center gap-4 overflow-hidden', className)}>
      {columns.map((col, c) => (
        <div
          key={c}
          className="flex w-1/4 max-w-[220px] shrink-0 flex-col gap-4 animate-[marquee-y_var(--d)_linear_infinite]"
          style={{ '--d': `${60 + c * 12}s`, animationDirection: c % 2 ? 'reverse' : 'normal', marginTop: c % 2 ? '-30%' : 0 } as CSSProperties}
        >
          {[...col, ...col].map((p, i) => (
            <img
              key={`${p.id}-${i}`}
              src={p.posterUrl ?? posterArtDataUrl(p)}
              onError={(e) => (e.currentTarget.src = posterArtDataUrl(p))}
              alt=""
              loading="lazy"
              className="aspect-[2/3] w-full rounded-xl object-cover"
            />
          ))}
        </div>
      ))}
    </div>
  )
}
