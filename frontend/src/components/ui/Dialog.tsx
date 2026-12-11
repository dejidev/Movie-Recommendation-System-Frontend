import { useEffect, useState, type ReactNode } from 'react'
import { Dialog as RDialog } from 'radix-ui'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import { cn } from '../../lib/cn'
import { duration, ease } from '../../theme/motion'
import { getLenis } from '../../lib/lenis'
import { Button } from './Button'

type DialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: ReactNode
  children?: ReactNode
  className?: string
}

/** Modal dialog: blurred backdrop, scales in, focus-trapped, closes on Esc or outside click. */
export function Dialog({ open, onOpenChange, title, description, children, className }: DialogProps) {
  // Pause smooth scrolling underneath the dialog.
  useEffect(() => {
    if (!open) return
    getLenis()?.stop()
    return () => getLenis()?.start()
  }, [open])

  return (
    <RDialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <RDialog.Portal forceMount>
            <RDialog.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: duration.base }}
              />
            </RDialog.Overlay>
            <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center p-4">
              <RDialog.Content
                asChild
                forceMount
                // Radix warns about a missing description unless this is explicitly undefined.
                {...(!description && { 'aria-describedby': undefined })}
              >
                <motion.div
                  data-lenis-prevent
                  className={cn(
                    'glass-strong pointer-events-auto relative max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-3xl p-6 shadow-panel sm:p-8',
                    className,
                  )}
                  initial={{ opacity: 0, scale: 0.96, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97, y: 8 }}
                  transition={{ duration: duration.base, ease: ease.cinematic }}
                >
                  <RDialog.Title className="pr-8 font-display text-2xl font-semibold tracking-tight">{title}</RDialog.Title>
                  {description && (
                    <RDialog.Description className="mt-2 text-sm leading-relaxed text-muted">
                      {description}
                    </RDialog.Description>
                  )}
                  {children && <div className="mt-6">{children}</div>}
                  <RDialog.Close asChild>
                    <Button variant="ghost" size="icon-sm" className="absolute right-4 top-4" aria-label="Close">
                      <X />
                    </Button>
                  </RDialog.Close>
                </motion.div>
              </RDialog.Content>
            </div>
          </RDialog.Portal>
        )}
      </AnimatePresence>
    </RDialog.Root>
  )
}

type ConfirmDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  tone?: 'default' | 'danger'
  /** May return a promise; the dialog shows a spinner and closes when it resolves. */
  onConfirm: () => unknown
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'default',
  onConfirm,
}: ConfirmDialogProps) {
  const [busy, setBusy] = useState(false)

  async function handleConfirm() {
    setBusy(true)
    try {
      await onConfirm()
      onOpenChange(false)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !busy && onOpenChange(o)} title={title} description={description}>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={busy}>
          {cancelLabel}
        </Button>
        <Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={handleConfirm} loading={busy}>
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  )
}
