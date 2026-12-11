import type { CSSProperties } from 'react'
import { Toaster as Sonner } from 'sonner'


/** App-wide toasts, themed to match. Mount once. */
export function Toaster() {
  return (
    <Sonner
      theme="dark"
      position="bottom-right"
      gap={10}
      toastOptions={{ className: '!rounded-2xl !font-sans !shadow-panel !backdrop-blur-xl' }}
      style={
        {
          '--normal-bg': 'rgb(20 20 27 / 0.92)',
          '--normal-border': 'var(--color-line-strong)',
          '--normal-text': 'var(--color-fg)',
          '--success-bg': 'rgb(20 20 27 / 0.92)',
          '--success-border': 'rgb(63 217 154 / 0.35)',
          '--success-text': 'var(--color-success)',
          '--error-bg': 'rgb(20 20 27 / 0.92)',
          '--error-border': 'rgb(255 100 100 / 0.35)',
          '--error-text': 'var(--color-danger)',
        } as CSSProperties
      }
    />
  )
}
