import { createContext } from 'react'

export type QuickSearchContextValue = { open: () => void; close: () => void; isOpen: boolean }

export const QuickSearchContext = createContext<QuickSearchContextValue | null>(null)
