import { useId } from 'react'
import { motion } from 'motion/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '../../lib/cn'
import { spring } from '../../theme/motion'

type PaginationProps = {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  className?: string
}

/** Page numbers around the current page, with the first and last always shown. */
function pageItems(page: number, total: number): (number | 'gap')[] {
  const pages = [...new Set([1, total, page - 1, page, page + 1])]
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b)
  const items: (number | 'gap')[] = []
  pages.forEach((p, i) => {
    if (i > 0 && p - pages[i - 1] > 1) items.push('gap')
    items.push(p)
  })
  return items
}

export function Pagination({ page, totalPages, onPageChange, className }: PaginationProps) {
  const id = useId()
  if (totalPages <= 1) return null
  const arrow =
    'grid size-10 place-items-center rounded-full text-muted transition hover:bg-white/5 hover:text-fg disabled:pointer-events-none disabled:opacity-30'

  return (
    <nav aria-label="Pagination" className={cn('flex items-center justify-center gap-1', className)}>
      <button className={arrow} onClick={() => onPageChange(page - 1)} disabled={page <= 1} aria-label="Previous page">
        <ChevronLeft className="size-4" />
      </button>
      {pageItems(page, totalPages).map((item, i) =>
        item === 'gap' ? (
          <span key={`gap-${i}`} className="w-6 text-center text-subtle">
            …
          </span>
        ) : (
          <button
            key={item}
            onClick={() => onPageChange(item)}
            aria-current={item === page ? 'page' : undefined}
            className={cn(
              'relative grid size-10 place-items-center rounded-full text-sm tabular-nums transition-colors',
              item === page ? 'font-semibold text-accent-ink' : 'text-muted hover:bg-white/5 hover:text-fg',
            )}
          >
            {item === page && (
              <motion.span layoutId={`${id}-page`} className="absolute inset-0 rounded-full bg-accent" transition={spring.snappy} />
            )}
            <span className="relative">{item}</span>
          </button>
        ),
      )}
      <button className={arrow} onClick={() => onPageChange(page + 1)} disabled={page >= totalPages} aria-label="Next page">
        <ChevronRight className="size-4" />
      </button>
    </nav>
  )
}
