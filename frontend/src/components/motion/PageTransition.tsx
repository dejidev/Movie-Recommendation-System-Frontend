import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { pageVariants } from '../../theme/motion'

/** Wrap a page's content so it fades and lifts in, and blurs out on route change. */
export function PageTransition({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div variants={pageVariants} initial="initial" animate="enter" exit="exit" className={className}>
      {children}
    </motion.div>
  )
}
