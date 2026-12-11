import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '../../lib/cn'

type RailProps = {
  children: ReactNode
  label: string
  className?: string
  /** Vertical position of the arrows, e.g. to centre them on posters rather than on the captions. */
  arrowTop?: string
  /** Run to the edges of the screen while the first card stays aligned with the page content. Needs an overflow-x-clip ancestor. */
  bleed?: boolean
}

/**
 * A horizontal row that scrolls by touch, trackpad, arrow buttons or by dragging with the mouse.
 * Edges fade out where there's more to see.
 */
export function Rail({ children, label, className, arrowTop = '40%', bleed = false }: RailProps) {
  const ref = useRef<HTMLUListElement>(null)
  const [edges, setEdges] = useState({ start: true, end: true })
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null)

  const measure = () => {
    const el = ref.current
    if (!el) return
    setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 })
  }

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(() => {
      setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 })
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const page = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: 'smooth' })

  const onPointerDown = (e: PointerEvent<HTMLUListElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false }
  }
  const onPointerMove = (e: PointerEvent<HTMLUListElement>) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true
      e.currentTarget.setPointerCapture(e.pointerId)
      e.currentTarget.style.scrollSnapType = 'none'
    }
    if (d.moved) e.currentTarget.scrollLeft = d.left - dx
  }
  const endDrag = (e: PointerEvent<HTMLUListElement>) => {
    const d = drag.current
    drag.current = null
    if (!d?.moved) return
    e.currentTarget.style.scrollSnapType = ''
    // Swallow the click that ends a drag so it doesn't open a card.
    const swallow = (ev: MouseEvent) => ev.preventDefault()
    window.addEventListener('click', swallow, { capture: true, once: true })
    setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 0)
  }

  const mask = `linear-gradient(to right, ${edges.start ? 'black' : 'transparent'}, black 6%, black 94%, ${edges.end ? 'black' : 'transparent'})`

  return (
    <div className={cn('group/rail relative', className)}>
      <ul
        ref={ref}
        aria-label={label}
        onScroll={measure}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDragStart={(e) => e.preventDefault()}
        className={cn(
          'flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [scrollbar-width:none] sm:gap-5 [&::-webkit-scrollbar]:hidden',
          bleed
            ? 'mx-[calc(50%-50vw)] scroll-px-5 px-5 sm:scroll-px-[max(2rem,calc(50vw-38rem))] sm:px-[max(2rem,calc(50vw-38rem))]'
            : '-mx-5 scroll-px-5 px-5 sm:-mx-8 sm:scroll-px-8 sm:px-8',
        )}
        style={{ maskImage: mask, WebkitMaskImage: mask }}
      >
        {children}
      </ul>
      <RailArrow side="left" hidden={edges.start} top={arrowTop} onClick={() => page(-1)} />
      <RailArrow side="right" hidden={edges.end} top={arrowTop} onClick={() => page(1)} />
    </div>
  )
}

function RailArrow({ side, hidden, top, onClick }: { side: 'left' | 'right'; hidden: boolean; top: string; onClick: () => void }) {
  const Icon = side === 'left' ? ChevronLeft : ChevronRight
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-hidden
      onClick={onClick}
      style={{ top }}
      className={cn(
        'glass-strong absolute z-10 hidden size-12 -translate-y-1/2 place-items-center rounded-full text-fg shadow-panel transition duration-300 hover:scale-110 hover:text-accent sm:grid',
        side === 'left' ? '-left-3' : '-right-3',
        hidden ? 'pointer-events-none scale-75 opacity-0' : 'opacity-0 group-hover/rail:opacity-100',
      )}
    >
      <Icon className="size-5" />
    </button>
  )
}
