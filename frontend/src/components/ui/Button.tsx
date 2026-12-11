import type { ComponentProps } from 'react'
import { Slot } from 'radix-ui'
import { cn } from '../../lib/cn'
import { Magnetic } from '../motion/Magnetic'
import { Spinner } from './Spinner'

const variants = {
  primary: 'bg-accent text-accent-ink hover:bg-accent-strong hover:shadow-glow',
  secondary: 'glass text-fg hover:bg-white/10 hover:border-line-strong',
  outline: 'border border-line-strong text-fg hover:border-accent/60 hover:text-accent',
  ghost: 'text-muted hover:bg-white/5 hover:text-fg',
  danger: 'border border-danger/30 bg-danger/15 text-danger hover:bg-danger/25',
} as const

const sizes = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-6 text-sm',
  lg: 'h-14 px-8 text-base',
  icon: 'size-11',
  'icon-sm': 'size-9',
} as const

export type ButtonProps = ComponentProps<'button'> & {
  variant?: keyof typeof variants
  size?: keyof typeof sizes
  loading?: boolean
  /** Pull toward the mouse (use for hero CTAs, not for every button). */
  magnetic?: boolean
  /** Render the single child (e.g. a <Link>) with button styles instead of a <button>. */
  asChild?: boolean
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  magnetic = false,
  asChild = false,
  className,
  children,
  disabled,
  type,
  ...props
}: ButtonProps) {
  const classes = cn(
    'relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium',
    'transition-[background-color,color,border-color,box-shadow,transform] duration-200 ease-[var(--ease-cinematic)]',
    'active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50',
    '[&_svg]:size-4 [&_svg]:shrink-0',
    variants[variant],
    sizes[size],
    className,
  )

  const button = asChild ? (
    <Slot.Root className={classes} {...props}>
      {children}
    </Slot.Root>
  ) : (
    <button
      type={type ?? 'button'}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <Spinner className="absolute" label="Please wait" />}
      <span className={cn('inline-flex items-center gap-2', loading && 'invisible')}>{children}</span>
    </button>
  )

  return magnetic ? <Magnetic>{button}</Magnetic> : button
}
