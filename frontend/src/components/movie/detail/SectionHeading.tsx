import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { cn } from '../../../lib/cn'
import { ease } from '../../../theme/motion'
import { TextReveal } from '../../motion'

type SectionHeadingProps = {
  eyebrow: string
  title: string
  aside?: ReactNode
  className?: string
}

/** Eyebrow line that draws in, then a title rising from a mask. Optional controls on the right. */
export function SectionHeading({ eyebrow, title, aside, className }: SectionHeadingProps) {
  return (
    <div className={cn('mb-8 flex flex-wrap items-end justify-between gap-4', className)}>
      <div>
        <motion.p
          className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.3em] text-accent"
          initial={{ opacity: 0, x: -12 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.8 }}
          transition={{ duration: 0.8, ease: ease.cinematic }}
        >
          <motion.span
            className="h-px w-8 origin-left bg-accent"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.1, ease: ease.cinematic }}
          />
          {eyebrow}
        </motion.p>
        <TextReveal text={title} as="h2" className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl" />
      </div>
      {aside}
    </div>
  )
}
