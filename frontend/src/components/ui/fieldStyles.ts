import { cn } from '../../lib/cn'

export const fieldClasses = cn(
  'w-full rounded-xl border border-line bg-white/[0.03] px-4 text-sm text-fg placeholder:text-subtle',
  'outline-none transition duration-200 hover:border-line-strong',
  'focus:border-accent/60 focus:bg-white/[0.05] focus:ring-4 focus:ring-accent/10 focus-visible:outline-none',
  'disabled:cursor-not-allowed disabled:opacity-50',
)

export const invalidClasses = 'border-danger/60 hover:border-danger/60 focus:border-danger focus:ring-danger/15'
