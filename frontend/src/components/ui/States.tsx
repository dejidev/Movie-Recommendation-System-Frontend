import type { ReactNode } from 'react'
import { AlertTriangle, RotateCw } from 'lucide-react'
import { cn } from '../../lib/cn'
import { Button } from './Button'

type StateProps = {
  icon?: ReactNode
  title: string
  description?: ReactNode
  action?: ReactNode
  className?: string
}

function StateFrame({ icon, title, description, action, className, tone }: StateProps & { tone: 'neutral' | 'danger' }) {
  return (
    <div className={cn('flex flex-col items-center px-6 py-16 text-center', className)}>
      {icon && (
        <div
          className={cn(
            'mb-6 grid size-16 place-items-center rounded-2xl border [&_svg]:size-7',
            tone === 'danger' ? 'border-danger/25 bg-danger/10 text-danger' : 'border-line bg-white/[0.03] text-accent',
          )}
        >
          {icon}
        </div>
      )}
      <h3 className="font-display text-xl font-semibold tracking-tight">{title}</h3>
      {description && <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

/** Nothing here yet (empty list, no search results). */
export function EmptyState(props: StateProps) {
  return <StateFrame tone="neutral" {...props} />
}

/** Something failed. Pass onRetry to show a Try again button. */
export function ErrorState({
  title = 'Something went wrong',
  description = 'Please try again in a moment.',
  onRetry,
  className,
}: Partial<Omit<StateProps, 'icon' | 'action'>> & { onRetry?: () => void }) {
  return (
    <StateFrame
      tone="danger"
      icon={<AlertTriangle />}
      title={title}
      description={description}
      className={className}
      action={
        onRetry && (
          <Button variant="secondary" onClick={onRetry}>
            <RotateCw /> Try again
          </Button>
        )
      }
    />
  )
}
