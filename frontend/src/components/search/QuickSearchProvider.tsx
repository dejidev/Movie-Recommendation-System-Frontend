import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { QuickSearchContext } from './context'
import { QuickSearch } from './QuickSearch'

function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null
  return !!el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName))
}

/** Owns the search overlay and its shortcuts: ⌘K / Ctrl+K anywhere, or / when not typing. */
export function QuickSearchProvider({ children }: { children: ReactNode }) {
  const [isOpen, setOpen] = useState(false)
  const open = useCallback(() => setOpen(true), [])
  const close = useCallback(() => setOpen(false), [])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((o) => !o)
      } else if (e.key === '/' && !e.metaKey && !e.ctrlKey && !isTyping(e.target)) {
        e.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const value = useMemo(() => ({ open, close, isOpen }), [open, close, isOpen])

  return (
    <QuickSearchContext.Provider value={value}>
      {children}
      <QuickSearch open={isOpen} onOpenChange={setOpen} />
    </QuickSearchContext.Provider>
  )
}
