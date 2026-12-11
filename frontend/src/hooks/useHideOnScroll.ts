import { useState } from 'react'
import { useMotionValueEvent, useScroll } from 'motion/react'

/** `hidden` while scrolling down past `threshold`; `scrolled` once off the very top. Shared by the header and sticky bars. */
export function useHideOnScroll(threshold = 300) {
  const { scrollY } = useScroll()
  const [state, setState] = useState({ hidden: false, scrolled: false })
  useMotionValueEvent(scrollY, 'change', (y) => {
    const previous = scrollY.getPrevious() ?? 0
    const next = { hidden: y > previous && y > threshold, scrolled: y > 40 }
    setState((s) => (s.hidden === next.hidden && s.scrolled === next.scrolled ? s : next))
  })
  return state
}
