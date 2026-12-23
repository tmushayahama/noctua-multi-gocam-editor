import type React from 'react'
import { Button, Checkbox, Popover } from '@mantine/core'
import { IoChevronDown } from 'react-icons/io5'
import type { JoinOption } from '@/features/gocam/models/joinOptions'
import { JOIN_OPTIONS } from '@/features/gocam/models/joinOptions'
import { useGraphOptions } from '../hooks/useGraphOptions'

const JoinOptionsMenu: React.FC = () => {
  const { layout, joinOptions, toggleJoinOption } = useGraphOptions()

  return (
    <Popover position="bottom-start">
      <Popover.Target>
        <Button size="xs" variant="default" rightSection={<IoChevronDown />}>
          Join options{joinOptions.length > 0 && ` (${joinOptions.length})`}
        </Button>
      </Popover.Target>
      <Popover.Dropdown>
        <p className="mb-2 max-w-64 text-xs text-gray-600">
          Units join when their enabler, function and process match. Also require:
        </p>
        <div className="flex flex-col gap-2">
          {(Object.keys(JOIN_OPTIONS) as JoinOption[]).map(option => (
            <Checkbox
              key={option}
              size="xs"
              label={JOIN_OPTIONS[option].label}
              checked={joinOptions.includes(option)}
              onChange={() => toggleJoinOption(option)}
              disabled={option === 'cell' && layout === 'cells'}
              className={option === 'molecules' ? 'border-t border-gray-200 pt-2' : ''}
            />
          ))}
        </div>
      </Popover.Dropdown>
    </Popover>
  )
}

export default JoinOptionsMenu
