import type React from 'react'
import { useMemo } from 'react'
import { useAppDispatch } from '@/app/hooks'
import { Button, Checkbox, Popover, Radio } from '@mantine/core'
import { TbArrowsJoin2, TbChevronDown } from 'react-icons/tb'
import type { JoinOption, JoinRule, MatchRule } from '@/features/gocam/models/joinOptions'
import {
  DEFAULT_MATCH_RULE,
  JOIN_OPTIONS,
  JOIN_PRESETS,
  MATCH_RULES,
} from '@/features/gocam/models/joinOptions'
import { countShared, joinModels } from '@/features/gocam/services/joinServices'
import { useGraphOptions } from '../hooks/useGraphOptions'
import { useVisibleModels } from '../hooks/useVisibleModels'
import { clearExceptions } from '../slices/viewSlice'

const MATCHES = Object.keys(MATCH_RULES) as MatchRule[]
const OPTIONS = Object.keys(JOIN_OPTIONS) as JoinOption[]

const toggle = (options: JoinOption[], option: JoinOption) =>
  options.includes(option) ? options.filter(name => name !== option) : [...options, option]

const Count: React.FC<{ value: number }> = ({ value }) => (
  <span className="text-xs text-ink-soft tabular-nums">{value}</span>
)

/** Mounted only while the menu is open, since it joins the models again for every choice. */
const JoinOptionsForm: React.FC = () => {
  const { layout, joinRule, setMatch, toggleJoinOption, setJoinRule } = useGraphOptions()
  const { visibleModels: models } = useVisibleModels()
  const dispatch = useAppDispatch()
  const { match, options, exceptions } = joinRule
  const hasExceptions = exceptions && exceptions.joined.length + exceptions.split.length > 0

  const counts = useMemo(() => {
    const count = (change: Partial<JoinRule>) =>
      countShared(joinModels(models, { ...joinRule, ...change }))
    return {
      now: count({}),
      matches: new Map(MATCHES.map(match => [match, count({ match })])),
      options: new Map(
        OPTIONS.map(option => [option, count({ options: toggle(joinRule.options, option) })])
      ),
    }
  }, [models, joinRule])

  const isForced = (option: JoinOption) => option === 'cell' && layout === 'cells'
  const chosen = options.filter(option => !isForced(option))
  const isChosen = ({ rule }: { rule: JoinRule }) =>
    rule.match === match &&
    rule.options.length === chosen.length &&
    rule.options.every(option => chosen.includes(option))

  return (
    <div className="flex w-64 flex-col gap-3">
      <div className="flex gap-1">
        {JOIN_PRESETS.map(preset => (
          <Button
            key={preset.label}
            size="compact-xs"
            variant={isChosen(preset) ? 'filled' : 'default'}
            aria-pressed={isChosen(preset)}
            onClick={() => setJoinRule(preset.rule)}
          >
            {preset.label}
          </Button>
        ))}
      </div>
      <p className="text-xs text-ink-soft">
        <b>{counts.now === 1 ? '1 shared box' : `${counts.now} shared boxes`}</b> now. The numbers
        say how many there would be after a click.
      </p>
      {hasExceptions && (
        <div className="flex items-center justify-between gap-2 text-xs">
          Some units are joined or split by hand, in this view only.
          <Button
            size="compact-xs"
            variant="default"
            className="shrink-0"
            onClick={() => dispatch(clearExceptions())}
          >
            Undo
          </Button>
        </div>
      )}
      <Radio.Group
        size="xs"
        label="Units join when they have the same enabler and:"
        value={match}
        onChange={value => setMatch(value as MatchRule)}
      >
        <div className="mt-2 flex flex-col gap-2">
          {MATCHES.map(rule => (
            <div key={rule} className="flex justify-between">
              <Radio size="xs" value={rule} label={MATCH_RULES[rule].label} />
              <Count value={counts.matches.get(rule)!} />
            </div>
          ))}
        </div>
      </Radio.Group>
      <div className="flex flex-col gap-2">
        <p className="text-xs font-medium">Also require:</p>
        {OPTIONS.map(option => (
          <div
            key={option}
            className={`flex justify-between ${option === 'molecules' ? 'border-t border-line pt-2' : ''}`}
          >
            <Checkbox
              size="xs"
              label={JOIN_OPTIONS[option].label}
              checked={options.includes(option)}
              onChange={() => toggleJoinOption(option)}
              disabled={isForced(option)}
            />
            {/* Molecules are not units, so that choice changes no shared box. */}
            {!isForced(option) && option !== 'molecules' && (
              <Count value={counts.options.get(option)!} />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

const JoinOptionsMenu: React.FC = () => {
  const { joinRule } = useGraphOptions()
  const changeCount = joinRule.options.length + (joinRule.match === DEFAULT_MATCH_RULE ? 0 : 1)

  return (
    <Popover position="bottom-start">
      <Popover.Target>
        <Button
          size="xs"
          variant="default"
          leftSection={<TbArrowsJoin2 size={15} />}
          rightSection={<TbChevronDown />}
        >
          Join options{changeCount > 0 && ` (${changeCount})`}
        </Button>
      </Popover.Target>
      <Popover.Dropdown>
        <JoinOptionsForm />
      </Popover.Dropdown>
    </Popover>
  )
}

export default JoinOptionsMenu
