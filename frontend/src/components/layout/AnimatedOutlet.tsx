import { AnimatePresence, motion } from 'motion/react'
import { useLocation, useOutlet } from 'react-router-dom'
import { scrollToTop } from '../../lib/lenis'
import { pageVariants } from '../../theme/motion'

/**
 * Renders the matched child route with an exit/enter transition between pages.
 * `routeKey` groups paths that shouldn't animate between each other.
 */
export function AnimatedOutlet({ routeKey = (p: string) => p }: { routeKey?: (pathname: string) => string }) {
  const location = useLocation()
  const outlet = useOutlet()

  return (
    <AnimatePresence mode="wait" initial={false} onExitComplete={() => scrollToTop(true)}>
      <motion.div data-page key={routeKey(location.pathname)} variants={pageVariants} initial="initial" animate="enter" exit="exit">
        {outlet}
      </motion.div>
    </AnimatePresence>
  )
}
