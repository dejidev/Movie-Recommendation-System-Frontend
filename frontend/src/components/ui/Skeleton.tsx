import { cn } from '../../lib/cn'

/** Shimmering placeholder. Give it the size and shape of what's loading. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn('skeleton animate-shimmer rounded-xl', className)} />
}
