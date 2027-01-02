import type React from 'react'
import { ActionIcon } from '@mantine/core'
import { TbLayoutSidebarLeftCollapse, TbLayoutSidebarRightCollapse } from 'react-icons/tb'
import { usePanel } from './panelContext'

/** For the heading of a side panel. */
const HidePanelButton: React.FC<{ className?: string }> = ({ className }) => {
  const { side, id, hide } = usePanel()
  const Icon = side === 'left' ? TbLayoutSidebarLeftCollapse : TbLayoutSidebarRightCollapse
  return (
    <ActionIcon
      className={className}
      aria-label="Hide the panel"
      title="Hide the panel"
      aria-expanded
      aria-controls={id}
      onClick={hide}
    >
      <Icon size={18} />
    </ActionIcon>
  )
}

export default HidePanelButton
