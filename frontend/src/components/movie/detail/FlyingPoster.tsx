import { useLayoutEffect, useRef, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { animate } from 'motion/react'
import type { PosterOrigin } from '../../../lib/posterOrigin'
import { ease } from '../../../theme/motion'

type FlyingPosterProps = {
  origin: PosterOrigin
  /** Where the poster ends up on the movie page. */
  targetRef: RefObject<HTMLElement | null>
  onLanded: () => void
}

/**
 * A copy of the clicked card's poster that flies from where it was on the previous page
 * into its place in the movie hero. The real poster stays hidden until it lands.
 */
export function FlyingPoster({ origin, targetRef, onLanded }: FlyingPosterProps) {
  const ref = useRef<HTMLDivElement>(null)
  const landed = useRef(onLanded)
  useLayoutEffect(() => {
    landed.current = onLanded
  })

  useLayoutEffect(() => {
    const el = ref.current
    const target = targetRef.current
    if (!el || !target) return landed.current()

    // The page (and maybe the whole scene) is still sliding in; aim for where the slot will be once it settles.
    let settleY = 0
    for (let page = target.closest<HTMLElement>('[data-page]'); page; page = page.parentElement?.closest<HTMLElement>('[data-page]') ?? null) {
      const transform = getComputedStyle(page).transform
      if (transform && transform !== 'none') settleY += new DOMMatrixReadOnly(transform).m42
    }

    const from = origin.rect
    const to = target.getBoundingClientRect()
    let cancelled = false
    const controls = animate(
      el,
      {
        x: [0, to.left - from.left],
        y: [0, to.top - settleY - from.top],
        width: [from.width, to.width],
        height: [from.height, to.height],
        rotate: [0, -2, 0],
        boxShadow: ['0 10px 30px rgba(0,0,0,0.4)', '0 60px 120px rgba(0,0,0,0.7)', '0 40px 80px rgba(0,0,0,0.6)'],
      },
      { duration: 1, ease: ease.cinematic },
    )
    void controls.then(() => {
      if (!cancelled) landed.current()
    })
    return () => {
      cancelled = true
      controls.stop()
    }
  }, [origin, targetRef])

  return createPortal(
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed z-70 overflow-hidden rounded-2xl border border-white/10 bg-surface-2"
      style={{ left: origin.rect.left, top: origin.rect.top, width: origin.rect.width, height: origin.rect.height }}
    >
      {origin.src && <img src={origin.src} alt="" className="size-full object-cover" />}
    </div>,
    document.body,
  )
}
