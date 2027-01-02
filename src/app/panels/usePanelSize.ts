import { useSyncExternalStore } from 'react'
import { useLocalStorage } from '@mantine/hooks'
import type { PanelSide } from './panelContext'

/** The widths in pixels. At the smallest one the buttons in a panel still fit. */
const MIN_WIDTH = 240
const MAX_WIDTH = 560
/** Between two panels that are as wide as they can be. */
const MIN_GRAPH_WIDTH = 400
/** Around and between the parts of the page. */
const GAPS = 64

const WIDE_WINDOW = 1400
const DEFAULT_WIDTHS: Record<PanelSide, { usual: number; wide: number }> = {
  left: { usual: 264, wide: 304 },
  right: { usual: 288, wide: 352 },
}

interface StoredPanel {
  /** Null when the curator didn't change it. */
  width: number | null
  isHidden: boolean
}

const UNCHANGED: StoredPanel = { width: null, isHidden: false }

const listenToResize = (onResize: () => void) => {
  window.addEventListener('resize', onResize)
  return () => window.removeEventListener('resize', onResize)
}

/** How wide a side panel is, and whether it is hidden. The browser remembers both. */
export const usePanelSize = (side: PanelSide) => {
  const [stored, setStored] = useLocalStorage<StoredPanel>({
    key: `multi-gocam-${side}-panel`,
    defaultValue: UNCHANGED,
    getInitialValueInEffect: false,
  })
  const windowWidth = useSyncExternalStore(listenToResize, () => window.innerWidth)
  const room = (windowWidth - GAPS - MIN_GRAPH_WIDTH) / 2
  const max = Math.round(Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, room)))
  const clamp = (width: number) => Math.round(Math.min(max, Math.max(MIN_WIDTH, width)))
  const { usual, wide } = DEFAULT_WIDTHS[side]

  return {
    width: clamp(stored.width ?? (windowWidth >= WIDE_WINDOW ? wide : usual)),
    min: MIN_WIDTH,
    max,
    isHidden: stored.isHidden,
    resize: (width: number) => setStored(panel => ({ ...panel, width: clamp(width) })),
    resetWidth: () => setStored(panel => ({ ...panel, width: null })),
    setHidden: (isHidden: boolean) => setStored(panel => ({ ...panel, isHidden })),
  }
}
