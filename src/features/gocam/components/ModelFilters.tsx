import type React from 'react'
import { Button, Checkbox, Pill, Select } from '@mantine/core'
import { useGetContributorsQuery } from '@/features/users/slices/contributorsApiSlice'
import { useGetGroupsQuery } from '@/features/users/slices/groupsApiSlice'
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

/** What the search is limited to now, and lists to choose from. The rest is typed. */
const ModelFilters: React.FC<ModelFiltersProps> = ({
  filters,
  onChange,
  isExact,
  onExactChange,
}) => {
  const { data: speciesNames = {} } = useGetSpeciesNamesQuery()
  const { data: groups = [] } = useGetGroupsQuery()
  const { data: contributors = [] } = useGetContributorsQuery()

  const lists: { param: FilterParam; label: string; choices: Choice[] }[] = [
    {
      param: 'taxon',
      label: 'Species',
      choices: toSorted(
        Object.entries(speciesNames).map(([value, label]) => ({ value, label: label ?? value }))
      ),
    },
    {
      param: 'state',
      label: 'State',
      choices: STATES.map(state => ({ value: state, label: state.replace('_', ' ') })),
    },
    {
      param: 'group',
      label: 'Group',
      choices: toSorted(groups.map(({ id, label }) => ({ value: id, label }))),
    },
    {
      param: 'contributor',
      label: 'Contributor',
      choices: toSorted(contributors.map(({ uri, name }) => ({ value: uri, label: name ?? uri }))),
    },
  ]
  const listed = lists.map(({ param }) => param)
  const typedFilters = filters.filter(({ param }) => !listed.includes(param))

  return (
    <div className="flex flex-col gap-3 p-4">
      {typedFilters.length > 0 ? (
        <div className="flex flex-wrap items-center gap-1.5">
          {typedFilters.map(filter => (
            <Pill
              key={`${filter.param} ${filter.value}`}
              size="md"
              withRemoveButton
              className="bg-accent-200 font-medium text-accent-900"
              // Mantine leaves it out for the keyboard and screen readers.
              removeButtonProps={{
                'aria-label': `Remove ${filter.label}`,
                'aria-hidden': false,
                tabIndex: 0,
              }}
              onRemove={() => onChange(filters.filter(other => other !== filter))}
            >
              {filter.param === 'title' && 'Title: '}
              {filter.label}
            </Pill>
          ))}
          <Button size="compact-xs" variant="subtle" onClick={() => onChange([])}>
            Clear all
          </Button>
        </div>
      ) : (
        <p className="text-sm text-ink-soft">
          Type a gene, a term, a chemical, words of a title, a PMID or model IDs.
        </p>
      )}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {lists.map(({ param, label, choices }) => (
          <Select
            key={param}
            size="xs"
            searchable
            clearable
            allowDeselect
            aria-label={label}
            placeholder={label}
            // Inside the panel, or a click on it would close the panel.
            comboboxProps={{ withinPortal: false, width: 'max-content', position: 'bottom-start' }}
            limit={100}
            data={choices}
            value={filters.find(filter => filter.param === param)?.value ?? null}
            onChange={value => {
              const choice = choices.find(choice => choice.value === value)
              onChange(
                choice
                  ? addFilter(filters, { param, ...choice })
                  : filters.filter(filter => filter.param !== param)
              )
            }}
          />
        ))}
      </div>
      {filters.some(({ param }) => param === 'term') && (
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
