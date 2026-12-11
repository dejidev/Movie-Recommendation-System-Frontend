import type { CSSProperties, ReactNode } from 'react'
import { cn } from '../../lib/cn'

type MarqueeProps = {
  children: ReactNode
  /** Seconds for one full loop. */
  duration?: number
  reverse?: boolean
  pauseOnHover?: boolean
  className?: string
}

/** An endless horizontal strip. The content is rendered twice so the loop is seamless. */
export function Marquee({ children, duration = 40, reverse, pauseOnHover = true, className }: MarqueeProps) {
  const copy = 'flex shrink-0 items-center gap-10 pr-10'
  return (
    <div className={cn('group mask-fade-x flex overflow-hidden', className)}>
      <div
        className={cn(
          'flex shrink-0 animate-marquee',
          pauseOnHover && 'group-hover:[animation-play-state:paused]',
          reverse && '[animation-direction:reverse]',
        )}
        style={{ '--marquee-duration': `${duration}s` } as CSSProperties}
      >
        <div className={copy}>{children}</div>
        <div className={copy} aria-hidden>
          {children}
        </div>
      </div>
    </div>
  )
}
