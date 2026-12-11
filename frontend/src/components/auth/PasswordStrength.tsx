import { motion } from 'motion/react'
import { cn } from '../../lib/cn'
import { passwordScore } from '../../lib/validation'

const labels = ['', 'Too short', 'Okay', 'Good', 'Strong']
const colors = ['bg-line', 'bg-danger', 'bg-warning', 'bg-accent', 'bg-success']

/** Four bars that fill as the password gets stronger. */
export function PasswordStrength({ password }: { password: string }) {
  const score = passwordScore(password)
  return (
    <div className="-mt-1 flex items-center gap-3" aria-live="polite">
      <div className="flex flex-1 gap-1.5">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
            <motion.div
              className={cn('h-full origin-left rounded-full', colors[score])}
              initial={false}
              animate={{ scaleX: score >= i ? 1 : 0 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
            />
          </div>
        ))}
      </div>
      <span className="w-16 text-right text-xs text-subtle">{labels[score]}</span>
    </div>
  )
}
