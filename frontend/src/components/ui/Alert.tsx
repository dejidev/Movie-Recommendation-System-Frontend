import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { AlertCircle, CheckCircle2, Info } from 'lucide-react'
import { cn } from '../../lib/cn'

const tones = {
  danger: { cls: 'border-danger/30 bg-danger/10 text-danger', icon: AlertCircle },
  success: { cls: 'border-success/30 bg-success/10 text-success', icon: CheckCircle2 },
  info: { cls: 'border-accent/30 bg-accent/10 text-accent', icon: Info },
} as const

/** Inline message box. Animates in, and is announced to screen readers. */
export function Alert({ tone = 'danger', children, className }: { tone?: keyof typeof tones; children: ReactNode; className?: string }) {
  const { cls, icon: Icon } = tones[tone]
  return (
    <motion.div
      role={tone === 'danger' ? 'alert' : 'status'}
      initial={{ opacity: 0, y: -6, height: 0 }}
      animate={{ opacity: 1, y: 0, height: 'auto' }}
      exit={{ opacity: 0, y: -6, height: 0 }}
      className="overflow-hidden"
    >
      <div className={cn('flex gap-3 rounded-xl border px-4 py-3 text-sm', cls, className)}>
        <Icon className="mt-0.5 size-4 shrink-0" />
        <div className="leading-relaxed [&_a]:underline [&_a]:underline-offset-2">{children}</div>
      </div>
    </motion.div>
  )
}
