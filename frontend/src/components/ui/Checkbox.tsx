import { useId, type ComponentProps, type ReactNode } from 'react'
import { Checkbox as RCheckbox } from 'radix-ui'
import { Check } from 'lucide-react'
import { cn } from '../../lib/cn'

type CheckboxProps = ComponentProps<typeof RCheckbox.Root> & { label?: ReactNode }

export function Checkbox({ label, id, className, ...props }: CheckboxProps) {
  const autoId = useId()
  const boxId = id ?? autoId
  return (
    <div className="flex items-center gap-3">
      <RCheckbox.Root
        id={boxId}
        className={cn(
          'grid size-5 shrink-0 place-items-center rounded-md border border-line-strong bg-white/[0.03] transition duration-200',
          'hover:border-accent/60 data-[state=checked]:border-accent data-[state=checked]:bg-accent',
          className,
        )}
        {...props}
      >
        <RCheckbox.Indicator>
          <Check className="size-3.5 text-accent-ink" strokeWidth={3} />
        </RCheckbox.Indicator>
      </RCheckbox.Root>
      {label && (
        <label htmlFor={boxId} className="cursor-pointer select-none text-sm text-muted">
          {label}
        </label>
      )}
    </div>
  )
}
