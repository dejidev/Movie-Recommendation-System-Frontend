import { useRef, type ReactNode } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { cn } from '../../lib/cn'

type ParallaxProps = {
  children: ReactNode
  /** How far (px) the layer drifts in each direction while the section scrolls past. */
  offset?: number
  className?: string
}

/**
 * A clipped frame whose content (usually an image) drifts slower than the page.
 * The content is oversized by `offset` on each side so no gaps show.
 */
export function Parallax({ children, offset = 80, className }: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset])

  return (
    <div ref={ref} className={cn('relative overflow-hidden', className)}>
      <motion.div
        className="absolute inset-x-0 will-change-transform"
        style={{ top: -offset, bottom: -offset, y: reduced ? 0 : y }}
      >
        {children}
      </motion.div>
    </div>
  )
}
