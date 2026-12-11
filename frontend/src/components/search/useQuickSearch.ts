import { useContext } from 'react'
import { QuickSearchContext } from './context'

export function useQuickSearch() {
  const ctx = useContext(QuickSearchContext)
  if (!ctx) throw new Error('useQuickSearch must be used inside <QuickSearchProvider>')
  return ctx
}
