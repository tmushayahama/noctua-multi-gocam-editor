import type { ReactNode } from 'react'
import { ActionIcon, Tooltip } from '@mantine/core'
import { MdClose as CloseIcon } from 'react-icons/md'

interface DialogHeaderProps {
  title: ReactNode
  onClose: () => void
}

const DialogHeader = ({ title, onClose }: DialogHeaderProps) => (
  <div className="flex h-16 shrink-0 items-center justify-between border-b border-line bg-white px-6">
    <span className="font-display text-2xl font-bold text-ink">{title}</span>
    <Tooltip label="Close" withArrow position="left">
      <ActionIcon
        onClick={onClose}
        aria-label="Close"
        variant="subtle"
        color="gray"
        size="lg"
        radius="xl"
        className="!text-ink-soft hover:!bg-gray-100 hover:!text-ink"
      >
        <CloseIcon size={20} />
      </ActionIcon>
    </Tooltip>
  </div>
)

export default DialogHeader
