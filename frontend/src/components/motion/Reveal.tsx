import { motion, type HTMLMotionProps } from 'motion/react'
import { duration, ease, fadeUp, staggerContainer } from '../../theme/motion'

type RevealProps = HTMLMotionProps<'div'> & {
  delay?: number
  /** Distance in px the element rises from. */
  y?: number
  /** Fraction of the element that must be visible before it reveals. */
  amount?: number
  once?: boolean
}

/** Fades and lifts its content in when scrolled into view. */
export function Reveal({ delay = 0, y = 28, amount = 0.3, once = true, children, ...rest }: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount }}
      transition={{ duration: duration.slow, ease: ease.cinematic, delay }}
      {...rest}
    >
      {children}
    </motion.div>
  )
}

type RevealGroupProps = HTMLMotionProps<'div'> & { stagger?: number; delay?: number; amount?: number }

/** Reveals its <RevealItem> children one after another. */
export function RevealGroup({ stagger = 0.08, delay = 0, amount = 0.2, children, ...rest }: RevealGroupProps) {
  return (
    <motion.div
      variants={staggerContainer(stagger, delay)}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount }}
      {...rest}
    >
      {children}
    </motion.div>
  )
}

export function RevealItem({ children, ...rest }: HTMLMotionProps<'div'>) {
  return (
    <motion.div variants={fadeUp} {...rest}>
      {children}
    </motion.div>
  )
}
