import type { Transition, Variants } from 'motion/react'

// One motion language for the whole app. Mirrors the CSS curves in index.css.

export const ease = {
  /** Long, soft landing. The default for reveals and hero moments. */
  cinematic: [0.16, 1, 0.3, 1],
  /** Symmetric in-out, for things that move between two places. */
  smooth: [0.65, 0, 0.35, 1],
  /** Quick start, gentle stop. For small UI responses. */
  out: [0.22, 1, 0.36, 1],
} as const

export const duration = {
  fast: 0.15,
  base: 0.3,
  slow: 0.6,
  cinematic: 1.1,
} as const

export const spring = {
  snappy: { type: 'spring', stiffness: 420, damping: 32 },
  soft: { type: 'spring', stiffness: 160, damping: 20, mass: 0.6 },
  gentle: { type: 'spring', stiffness: 90, damping: 18 },
} satisfies Record<string, Transition>

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: duration.slow, ease: ease.cinematic } },
}

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: duration.slow, ease: ease.out } },
}

export const staggerContainer = (stagger = 0.08, delay = 0): Variants => ({
  hidden: {},
  visible: { transition: { staggerChildren: stagger, delayChildren: delay } },
})

export const pageVariants: Variants = {
  initial: { opacity: 0, y: 16, filter: 'blur(6px)' },
  enter: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: duration.slow, ease: ease.cinematic },
  },
  exit: {
    opacity: 0,
    y: -8,
    filter: 'blur(4px)',
    transition: { duration: duration.base, ease: ease.smooth },
  },
}
