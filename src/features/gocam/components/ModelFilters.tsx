import type React from 'react'
import { Button, Checkbox, MultiSelect, TextInput } from '@mantine/core'
import { useAppSelector } from '@/app/hooks'
import { selectAuthUser } from '@/features/auth/slices/authSlice'
import { useUserNames } from '../hooks/useUserNames'
import type { FilterParam, ModelFilter } from '../models/modelFilters'
import { addFilter } from '../models/modelFilters'
import { useGetSpeciesNamesQuery } from '../slices/speciesApiSlice'

const STATES = ['production', 'review', 'development', 'internal_test', 'template']

interface Choice {
  value: string
  label: string
}

const toSorted = (choices: Choice[]) => choices.sort((a, b) => a.label.localeCompare(b.label))

interface ModelFiltersProps {
  filters: ModelFilter[]
  onChange: (filters: ModelFilter[]) => void
  isExact: boolean
  onExactChange: (isExact: boolean) => void
}

/** Lists to narrow the search with. What is typed is a filter too, and shown above the results. */
const ModelFilters: React.FC<ModelFiltersProps> = ({
  filters,
  onChange,
  isExact,
  onExactChange,
}) => {
  const user = useAppSelector(selectAuthUser)
  const { data: speciesNames = {} } = useGetSpeciesNamesQuery()
  const { contributors, groups } = useUserNames()

  const getChosen = (param: FilterParam) => filters.filter(filter => filter.param === param)
  const without = (param: FilterParam) => filters.filter(filter => filter.param !== param)

  const lists: { param: FilterParam; label: string; choices: Choice[]; combined: string }[] = [
    {
      param: 'contributor',
      label: 'Curator',
      choices: toSorted(contributors.map(({ uri, name }) => ({ value: uri, label: name ?? uri }))),
      combined: 'any of these',
    },
    {
      param: 'group',
      label: 'Group',
      choices: toSorted(groups.map(({ id, label }) => ({ value: id, label }))),
      combined: 'any of these',
    },
    {
      param: 'taxon',
      label: 'Species',
      choices: toSorted(
        Object.entries(speciesNames).map(([value, label]) => ({ value, label: label ?? value }))
      ),
      combined: 'all of these',
    },
    {
      param: 'state',
      label: 'State',
      choices: STATES.map(state => ({ value: state, label: state.replace('_', ' ') })),
      combined: 'any of these',
    },
  ]
  const dates: { param: 'date' | 'dateend'; label: string }[] = [
    { param: 'date', label: 'Changed from' },
    { param: 'dateend', label: 'Changed until' },
  ]
  const mine: ModelFilter | null = user && {
    param: 'contributor',
    value: user.uri,
    label: user.name ?? user.uri,
  }

  return (
    <div className="flex flex-col gap-3">
      {mine && (
        <Button
          variant="light"
          fullWidth
          onClick={() => onChange(addFilter(without('contributor'), mine))}
        >
          My models
        </Button>
      )}
      {lists.map(({ param, label, choices, combined }) => {
        const chosen = getChosen(param)
        // Someone can be chosen who is not in the list of Noctua.
        const others = chosen.filter(({ value }) => choices.every(choice => choice.value !== value))
        return (
          <MultiSelect
            key={param}
            size="xs"
            searchable
            clearable
            hidePickedOptions
            label={
              <>
                {label}
                {chosen.length > 1 && (
                  <span className="font-normal text-ink-soft"> · {combined}</span>
                )}
              </>
            }
            aria-label={label}
            placeholder={chosen.length > 0 ? undefined : 'Any'}
            nothingFoundMessage="Nothing found"
            limit={100}
            data={[...choices, ...others.map(({ value, label }) => ({ value, label }))]}
            value={chosen.map(({ value }) => value)}
            onChange={values =>
              onChange([
                ...without(param),
                ...values.map(value => ({
                  param,
                  value,
                  label: [...choices, ...others].find(choice => choice.value === value)!.label,
                })),
              ])
            }
          />
        )
      })}
      <div className="flex flex-col gap-3">
        {dates.map(({ param, label }) => (
          <TextInput
            key={param}
            type="date"
            label={label}
            value={getChosen(param)[0]?.value ?? ''}
            onChange={({ currentTarget: { value } }) =>
              onChange(value ? addFilter(filters, { param, value, label }) : without(param))
            }
          />
        ))}
      </div>
      {getChosen('term').length > 0 && (
        <Checkbox
          size="xs"
          label="Only this exact term, not more specific ones"
          checked={isExact}
          onChange={event => onExactChange(event.currentTarget.checked)}
        />
      )}
    </div>
  )
}

export default ModelFilters
