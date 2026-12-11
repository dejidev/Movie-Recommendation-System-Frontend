import { useEffect } from 'react'
import Lenis from 'lenis'
import { useReducedMotion } from 'motion/react'
import { setLenis } from '../../lib/lenis'

/**
 * Inertia scrolling, off for reduced motion. Lenis runs its own frame loop, so GSAP isn't needed
 * on every page; the landing page hooks ScrollTrigger up to it when it loads.
 */
export function SmoothScroll() {
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced) return
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, autoRaf: true })
    setLenis(lenis)
    return () => {
      lenis.destroy()
      setLenis(null)
    }
  }, [reduced])

  return null
}
