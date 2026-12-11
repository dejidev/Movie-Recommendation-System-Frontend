import { Fragment } from 'react'
import { motion } from 'motion/react'
import { ease } from '../../theme/motion'

type TextRevealProps = {
  text: string
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span'
  className?: string
  delay?: number
  stagger?: number
  /** Animate on mount instead of when scrolled into view. */
  immediate?: boolean
  /** Controlled start: stays hidden until true (overrides immediate / in-view). */
  play?: boolean
}

const word = {
  hidden: { y: '110%' },
  visible: { y: '0%', transition: { duration: 0.9, ease: ease.cinematic } },
}

/** Headline whose words slide up from behind a mask, one after another. */
export function TextReveal({ text, as: Tag = 'h2', className, delay = 0, stagger = 0.06, immediate, play }: TextRevealProps) {
  const words = text.split(' ')
  const trigger = play !== undefined
    ? { animate: play ? 'visible' : 'hidden' }
    : immediate
    ? { animate: 'visible' }
    : { whileInView: 'visible', viewport: { once: true, amount: 0.5 } }

  return (
    <Tag className={className} aria-label={text}>
      <motion.span
        aria-hidden
        initial="hidden"
        {...trigger}
        transition={{ staggerChildren: stagger, delayChildren: delay }}
      >
        {words.map((w, i) => (
          <Fragment key={i}>
            <span className="inline-block overflow-hidden pb-[0.1em] -mb-[0.1em] align-bottom">
              <motion.span className="inline-block" variants={word}>
                {w}
              </motion.span>
            </span>
            {i < words.length - 1 && ' '}
          </Fragment>
        ))}
      </motion.span>
    </Tag>
  )
}
