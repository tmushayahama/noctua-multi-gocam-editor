import type React from 'react'
import { useState } from 'react'
import type { PanelSide } from './panelContext'

/** How far an arrow key moves it, in pixels. With Shift it is four times as far. */
const STEP = 16

interface PanelDividerProps {
  side: PanelSide
  /** The element that gets wider. */
  panelId: string
  width: number
  min: number
  max: number
  onResize: (width: number) => void
  onReset: () => void
}

/** Between a side panel and the graph. Dragging it, or the arrow keys, makes the panel wider or narrower. */
const PanelDivider: React.FC<PanelDividerProps> = ({
  side,
  panelId,
  width,
  min,
  max,
  onResize,
  onReset,
}) => {
  const [start, setStart] = useState<{ x: number; width: number } | null>(null)
  const isLeft = side === 'left'

  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = (isLeft ? STEP : -STEP) * (event.shiftKey ? 4 : 1)
    const widths: Record<string, number> = {
      ArrowLeft: width - step,
      ArrowRight: width + step,
      Home: min,
      End: max,
    }
    if (!(event.key in widths)) return
    event.preventDefault()
    onResize(widths[event.key])
  }

  return (
    <div
      role="separator"
      tabIndex={0}
      aria-label="Resize the panel"
      aria-orientation="vertical"
      aria-controls={panelId}
      aria-valuenow={width}
      aria-valuemin={min}
      aria-valuemax={max}
      title="Drag to resize, double-click to reset"
      className={`group absolute inset-y-0 flex w-4 cursor-col-resize touch-none items-center justify-center outline-none select-none ${
        isLeft ? '-right-4' : '-left-4'
      }`}
      onPointerDown={event => {
        if (event.button !== 0) return
        event.currentTarget.setPointerCapture(event.pointerId)
        setStart({ x: event.clientX, width })
      }}
      onPointerMove={event => {
        if (!start) return
        const moved = event.clientX - start.x
        onResize(start.width + (isLeft ? moved : -moved))
      }}
      onLostPointerCapture={() => setStart(null)}
      onKeyDown={onKeyDown}
      onDoubleClick={onReset}
    >
      <span
        className={`w-1.5 rounded-full transition-[height,background-color] group-hover:h-20 group-hover:bg-primary-500 group-focus-visible:h-20 group-focus-visible:bg-primary-500 ${
          start ? 'h-20 bg-primary-500' : 'h-10 bg-primary-200'
        }`}
      />
    </div>
  )
}

export default PanelDivider
