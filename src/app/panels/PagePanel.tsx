import type React from 'react'
import { useEffect, useRef } from 'react'
import { TbLayoutSidebarLeftExpand, TbLayoutSidebarRightExpand } from 'react-icons/tb'
import type { PanelSide } from './panelContext'
import { PanelContext } from './panelContext'
import PanelDivider from './PanelDivider'
import { usePanelSize } from './usePanelSize'

interface PagePanelProps {
  side: PanelSide
  /** Says what is in it while it is hidden. */
  title: string
  children: React.ReactNode
}

/** What is beside the graph. It can be made wider or narrower, and hidden. */
const PagePanel: React.FC<PagePanelProps> = ({ side, title, children }) => {
  const { width, min, max, isHidden, resize, resetWidth, setHidden } = usePanelSize(side)
  const rootRef = useRef<HTMLDivElement>(null)
  const wasToggled = useRef(false)
  const id = `${side}-panel`
  const toggle = (isHidden: boolean) => {
    wasToggled.current = true
    setHidden(isHidden)
  }
  const Icon = side === 'left' ? TbLayoutSidebarLeftExpand : TbLayoutSidebarRightExpand

  // The button that was clicked is gone, so the keyboard goes on from the other one.
  useEffect(() => {
    if (wasToggled.current)
      rootRef.current?.querySelector<HTMLElement>(`[aria-controls="${id}"]`)?.focus()
  }, [isHidden, id])

  return (
    <div ref={rootRef} className="relative z-10 shrink-0" style={isHidden ? undefined : { width }}>
      {isHidden && (
        <button
          type="button"
          className="flex flex-col items-center gap-3 rounded-full bg-white px-3 py-4 text-primary-500 shadow-panel hover:bg-primary-50"
          title="Show the panel"
          aria-expanded={false}
          aria-controls={id}
          onClick={() => toggle(false)}
        >
          <Icon size={18} aria-hidden="true" />
          <span className="font-display text-sm font-bold text-ink [writing-mode:vertical-rl]">
            {title}
          </span>
        </button>
      )}
      {/* What is in it stays as it was while it is hidden. */}
      <div id={id} className={isHidden ? 'hidden' : 'flex h-full flex-col gap-4'}>
        <PanelContext value={{ side, id, hide: () => toggle(true) }}>{children}</PanelContext>
      </div>
      {!isHidden && (
        <PanelDivider
          side={side}
          panelId={id}
          {...{ width, min, max }}
          onResize={resize}
          onReset={resetWidth}
        />
      )}
    </div>
  )
}

export default PagePanel
