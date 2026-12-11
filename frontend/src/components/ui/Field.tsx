import { useId, useState, type ComponentProps, type ReactNode } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { ChevronDown, Eye, EyeOff } from 'lucide-react'
import { cn } from '../../lib/cn'
import { fieldClasses, invalidClasses } from './fieldStyles'

type FieldShellProps = {
  id: string
  label?: string
  error?: string
  hint?: string
  aside?: ReactNode
  children: ReactNode
}

/** Label, control, and an animated error/hint line underneath. */
function FieldShell({ id, label, error, hint, aside, children }: FieldShellProps) {
  const message = error ?? hint
  return (
    <div className="flex flex-col gap-2">
      {(label || aside) && (
        <div className="flex items-baseline justify-between gap-4">
          {label && (
            <label htmlFor={id} className="text-sm font-medium text-fg/90">
              {label}
            </label>
          )}
          {aside}
        </div>
      )}
      {children}
      <AnimatePresence initial={false} mode="wait">
        {message && (
          <motion.p
            key={message}
            id={`${id}-desc`}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className={cn('text-xs', error ? 'text-danger' : 'text-subtle')}
            role={error ? 'alert' : undefined}
          >
            {message}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

function useFieldIds(id: string | undefined, error?: string, hint?: string) {
  const autoId = useId()
  const fieldId = id ?? autoId
  return {
    fieldId,
    a11y: {
      'aria-invalid': error ? true : undefined,
      'aria-describedby': error || hint ? `${fieldId}-desc` : undefined,
    },
  }
}

type BaseFieldProps = { label?: string; error?: string; hint?: string; aside?: ReactNode }

// ---------- Input ----------
export type InputProps = ComponentProps<'input'> & BaseFieldProps & { icon?: ReactNode }

export function Input({ label, error, hint, aside, icon, className, id, ...props }: InputProps) {
  const { fieldId, a11y } = useFieldIds(id, error, hint)
  return (
    <FieldShell id={fieldId} label={label} error={error} hint={hint} aside={aside}>
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-subtle [&_svg]:size-4">
            {icon}
          </span>
        )}
        <input
          id={fieldId}
          className={cn(fieldClasses, 'h-12', icon && 'pl-11', error && invalidClasses, className)}
          {...a11y}
          {...props}
        />
      </div>
    </FieldShell>
  )
}

// ---------- PasswordInput ----------
export function PasswordInput({ label, error, hint, aside, className, id, ...props }: Omit<InputProps, 'type'>) {
  const { fieldId, a11y } = useFieldIds(id, error, hint)
  const [visible, setVisible] = useState(false)
  return (
    <FieldShell id={fieldId} label={label} error={error} hint={hint} aside={aside}>
      <div className="relative">
        <input
          id={fieldId}
          type={visible ? 'text' : 'password'}
          className={cn(fieldClasses, 'h-12 pr-12', error && invalidClasses, className)}
          {...a11y}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-subtle transition hover:text-fg"
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
    </FieldShell>
  )
}

// ---------- Textarea ----------
export type TextareaProps = ComponentProps<'textarea'> & BaseFieldProps

export function Textarea({ label, error, hint, aside, className, id, maxLength, onChange, ...props }: TextareaProps) {
  const { fieldId, a11y } = useFieldIds(id, error, hint)
  const [uncontrolledLength, setUncontrolledLength] = useState(String(props.defaultValue ?? '').length)
  const length = props.value !== undefined ? String(props.value).length : uncontrolledLength
  const counter = maxLength ? (
    <span className={cn('text-xs tabular-nums', length > maxLength * 0.9 ? 'text-warning' : 'text-subtle')}>
      {length}/{maxLength}
    </span>
  ) : null

  return (
    <FieldShell id={fieldId} label={label} error={error} hint={hint} aside={aside ?? counter}>
      <textarea
        id={fieldId}
        maxLength={maxLength}
        onChange={(e) => {
          setUncontrolledLength(e.target.value.length)
          onChange?.(e)
        }}
        className={cn(fieldClasses, 'min-h-28 resize-y py-3 leading-relaxed', error && invalidClasses, className)}
        {...a11y}
        {...props}
      />
    </FieldShell>
  )
}

// ---------- Select (native, for accessibility and mobile pickers) ----------
export type SelectProps = ComponentProps<'select'> & BaseFieldProps

export function Select({ label, error, hint, aside, className, id, children, ...props }: SelectProps) {
  const { fieldId, a11y } = useFieldIds(id, error, hint)
  return (
    <FieldShell id={fieldId} label={label} error={error} hint={hint} aside={aside}>
      <div className="relative">
        <select
          id={fieldId}
          className={cn(fieldClasses, 'h-12 cursor-pointer appearance-none pr-10 [&>option]:bg-surface-2', error && invalidClasses, className)}
          {...a11y}
          {...props}
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-subtle" />
      </div>
    </FieldShell>
  )
}
