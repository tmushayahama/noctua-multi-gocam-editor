import type React from 'react'
import { Button, Checkbox, Popover, Radio } from '@mantine/core'
import { IoChevronDown } from 'react-icons/io5'
import type { JoinOption, MatchRule } from '@/features/gocam/models/joinOptions'
import { DEFAULT_MATCH_RULE, JOIN_OPTIONS, MATCH_RULES } from '@/features/gocam/models/joinOptions'
import { useGraphOptions } from '../hooks/useGraphOptions'

const JoinOptionsMenu: React.FC = () => {
  const { layout, joinRule, setMatch, toggleJoinOption } = useGraphOptions()
  const { match, options } = joinRule
  const changeCount = options.length + (match === DEFAULT_MATCH_RULE ? 0 : 1)

  return (
    <Popover position="bottom-start">
      <Popover.Target>
        <Button size="xs" variant="default" rightSection={<IoChevronDown />}>
          Join options{changeCount > 0 && ` (${changeCount})`}
        </Button>
      </Popover.Target>
      <Popover.Dropdown>
        <Radio.Group
          size="xs"
          className="mb-3"
          label="Units join when they have the same enabler and:"
          value={match}
          onChange={value => setMatch(value as MatchRule)}
        >
          <div className="mt-2 flex flex-col gap-2">
            {(Object.keys(MATCH_RULES) as MatchRule[]).map(rule => (
              <Radio key={rule} size="xs" value={rule} label={MATCH_RULES[rule].label} />
            ))}
          </div>
        </Radio.Group>
        <p className="mb-2 text-xs font-medium">Also require:</p>
        <div className="flex flex-col gap-2">
          {(Object.keys(JOIN_OPTIONS) as JoinOption[]).map(option => (
            <Checkbox
              key={option}
              size="xs"
              label={JOIN_OPTIONS[option].label}
              checked={options.includes(option)}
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
