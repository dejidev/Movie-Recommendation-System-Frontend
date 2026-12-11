import { motion } from 'motion/react'
import { cn } from '../../lib/cn'
import { spring } from '../../theme/motion'

type SegmentedProps<T extends string> = {
  value: T
  onChange: (value: T) => void
  options: { value: T; label: string }[]
  /** Accessible name for the group. */
  label: string
  /** Unique per control on the page, so each highlight slides on its own. */
  layoutId: string
  className?: string
}

/** Pill-shaped choice between a few options; the gold highlight slides to the selected one. */
export function Segmented<T extends string>({ value, onChange, options, label, layoutId, className }: SegmentedProps<T>) {
  return (
    <div role="radiogroup" aria-label={label} className={cn('glass relative flex w-fit rounded-full p-1', className)}>
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cn(
              'relative h-9 rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60',
              active ? 'text-accent-ink' : 'text-muted hover:text-fg',
            )}
          >
            {active && <motion.span layoutId={layoutId} className="absolute inset-0 rounded-full bg-accent shadow-glow" transition={spring.snappy} />}
            <span className="relative">{o.label}</span>
          </button>
        )
      })}
    </div>
  )
}
