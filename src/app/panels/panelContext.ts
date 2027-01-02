import { createContext, use } from 'react'

export type PanelSide = 'left' | 'right'

interface PanelContextValue {
  side: PanelSide
  /** Of the element with what is in the panel. */
  id: string
  hide: () => void
}

/** The panel that something is in, so its heading can have the button that hides it. */
export const PanelContext = createContext<PanelContextValue | null>(null)

export const usePanel = () => {
  const panel = use(PanelContext)
  if (!panel) throw new Error('usePanel is only for what is inside a PagePanel')
  return panel
}
