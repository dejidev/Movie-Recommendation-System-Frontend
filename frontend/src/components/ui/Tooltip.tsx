import type { ReactNode } from 'react'
import { Tooltip as RTooltip } from 'radix-ui'

export const TooltipProvider = RTooltip.Provider

export function Tooltip({ content, children, side = 'top' }: { content: ReactNode; children: ReactNode; side?: 'top' | 'bottom' | 'left' | 'right' }) {
  return (
    <RTooltip.Root>
      <RTooltip.Trigger asChild>{children}</RTooltip.Trigger>
      <RTooltip.Portal>
        <RTooltip.Content
          side={side}
          sideOffset={8}
          className="glass-strong z-50 max-w-xs rounded-lg px-3 py-1.5 text-xs text-fg shadow-panel"
        >
          {content}
        </RTooltip.Content>
      </RTooltip.Portal>
    </RTooltip.Root>
  )
}
