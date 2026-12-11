import { motion } from 'motion/react'
import { ease } from '../../theme/motion'

/** A gold check that draws itself inside a ring, with sparks bursting outward. */
export function SuccessMark() {
  const sparks = Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2)
  return (
    <div className="relative mx-auto mb-8 size-24">
      {sparks.map((a, i) => (
        <motion.span
          key={i}
          className="absolute left-1/2 top-1/2 size-1.5 rounded-full bg-accent"
          initial={{ x: '-50%', y: '-50%', opacity: 0, scale: 0 }}
          animate={{ x: `calc(-50% + ${Math.cos(a) * 70}px)`, y: `calc(-50% + ${Math.sin(a) * 70}px)`, opacity: [0, 1, 0], scale: [0, 1.2, 0.4] }}
          transition={{ duration: 1.1, ease: ease.out, delay: 0.45 }}
        />
      ))}
      <svg viewBox="0 0 96 96" className="size-full text-accent drop-shadow-[0_0_24px_rgb(242_181_68/0.5)]">
        <motion.circle
          cx="48" cy="48" r="44" fill="rgb(242 181 68 / 0.1)" stroke="currentColor" strokeWidth="3"
          initial={{ pathLength: 0, rotate: -90 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.8, ease: ease.cinematic }}
          style={{ originX: '50%', originY: '50%' }}
        />
        <motion.path
          d="M30 49 L43 62 L67 36" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.5, ease: ease.out, delay: 0.55 }}
        />
      </svg>
    </div>
  )
}
