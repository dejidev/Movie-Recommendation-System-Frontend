import { createContext, useContext, useId, type ReactNode } from 'react'
import { Tabs as RTabs } from 'radix-ui'
import { motion } from 'motion/react'
import { cn } from '../../lib/cn'
import { spring } from '../../theme/motion'

const TabsContext = createContext<{ value: string; id: string } | null>(null)

type TabsProps = {
  value: string
  onValueChange: (value: string) => void
  children: ReactNode
  className?: string
}

/** Controlled tabs with a sliding highlight behind the active trigger. */
export function Tabs({ value, onValueChange, children, className }: TabsProps) {
  const id = useId()
  return (
    <TabsContext.Provider value={{ value, id }}>
      <RTabs.Root value={value} onValueChange={onValueChange} className={className}>
        {children}
      </RTabs.Root>
    </TabsContext.Provider>
  )
}

export function TabsList({ children, className, label }: { children: ReactNode; className?: string; label?: string }) {
  return (
    <RTabs.List aria-label={label} className={cn('glass inline-flex gap-1 rounded-full p-1', className)}>
      {children}
    </RTabs.List>
  )
}

export function TabsTrigger({
  value,
  children,
  className,
  disabled,
}: {
  value: string
  children: ReactNode
  className?: string
  disabled?: boolean
}) {
  const ctx = useContext(TabsContext)
  const active = ctx?.value === value
  return (
    <RTabs.Trigger
      value={value}
      disabled={disabled}
      className={cn(
        'relative h-9 rounded-full px-4 text-sm font-medium text-muted transition-colors hover:text-fg disabled:pointer-events-none disabled:opacity-40 data-[state=active]:text-accent-ink',
        className,
      )}
    >
      {active && (
        <motion.span
          layoutId={`${ctx?.id}-tab`}
          className="absolute inset-0 rounded-full bg-accent"
          transition={spring.snappy}
        />
      )}
      <span className="relative inline-flex items-center gap-2">{children}</span>
    </RTabs.Trigger>
  )
}

export function TabsContent({ value, children, className }: { value: string; children: ReactNode; className?: string }) {
  return (
    <RTabs.Content value={value} className={cn('focus-visible:outline-none', className)}>
      {children}
    </RTabs.Content>
  )
}
