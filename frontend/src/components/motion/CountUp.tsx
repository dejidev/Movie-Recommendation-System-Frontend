import { useEffect, useLayoutEffect, useRef } from 'react'
import { animate, useInView, useMotionValue, useReducedMotion } from 'motion/react'
import { ease } from '../../theme/motion'

type CountUpProps = {
  value: number
  duration?: number
  format?: (n: number) => string
  className?: string
}

const defaultFormat = (n: number) => Math.round(n).toLocaleString()

/** A number that counts up when it scrolls into view, and animates to new values when it changes. */
export function CountUp({ value, duration = 1.4, format = defaultFormat, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const reduced = useReducedMotion()
  const current = useMotionValue(0)
  const formatRef = useRef(format)
  useLayoutEffect(() => {
    formatRef.current = format
  })

  useEffect(() => {
    if (!inView) return
    const write = (n: number) => {
      if (ref.current) ref.current.textContent = formatRef.current(n)
    }
    if (reduced) {
      current.set(value)
      write(value)
      return
    }
    const controls = animate(current, value, { duration, ease: ease.out, onUpdate: write })
    return () => controls.stop()
  }, [inView, value, reduced, duration, current])

  return (
    <span className={className}>
      <span ref={ref} aria-hidden className="tabular-nums">
        {format(0)}
      </span>
      <span className="sr-only">{format(value)}</span>
    </span>
  )
}
