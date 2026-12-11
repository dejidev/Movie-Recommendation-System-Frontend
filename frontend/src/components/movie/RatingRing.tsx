import { cn } from '../../lib/cn'

/** TMDB rating (0–10) as a small circular gauge. */
export function RatingRing({ value, className }: { value: number; className?: string }) {
  const r = 16
  const c = 2 * Math.PI * r
  const color = value >= 7 ? 'text-success' : value >= 5 ? 'text-accent' : 'text-danger'
  return (
    <span
      className={cn('relative grid size-10 place-items-center rounded-full bg-bg/80 backdrop-blur-md', className)}
      aria-label={`Rated ${value.toFixed(1)} out of 10 on TMDB`}
    >
      <svg viewBox="0 0 40 40" className="absolute inset-0 -rotate-90">
        <circle cx="20" cy="20" r={r} fill="none" stroke="currentColor" strokeWidth="2.5" className="text-white/10" />
        <circle
          cx="20"
          cy="20"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.min(value, 10) / 10)}
          className={color}
        />
      </svg>
      <span className="relative text-[11px] font-semibold tabular-nums">{value.toFixed(1)}</span>
    </span>
  )
}
