import type React from 'react'
import { useEffect, useState } from 'react'
import { Combobox, TextInput, useCombobox } from '@mantine/core'
import { TbSearch } from 'react-icons/tb'
import { useSearchSuggestions } from '../hooks/useSearchSuggestions'
import { useUserNames } from '../hooks/useUserNames'
import type { FilterField, ModelFilter } from '../models/modelFilters'
import { readModelIds, readReference } from '../services/modelSearchText'

interface SuggestionGroup {
  label: string
  suggestions: { filter: ModelFilter; hint?: string }[]
}

const OPEN_IDS = 'open'
const MAX_NAMES = 5

const getKey = ({ field, value }: ModelFilter) => `${field} ${value}`

interface ModelSearchFieldProps {
  onChoose: (filter: ModelFilter) => void
  onOpenIds: (modelIds: string[]) => void
}

/** Suggests what to search for while typing: words of a title, people, groups, genes and terms. */
const ModelSearchField: React.FC<ModelSearchFieldProps> = ({ onChoose, onOpenIds }) => {
  const combobox = useCombobox({ onDropdownClose: () => combobox.resetSelectedOption() })
  const { contributors, groups: userGroups } = useUserNames()
  const [text, setText] = useState('')

  const typed = text.trim()
  const modelIds = readModelIds(typed)
  const reference = readReference(typed)
  const { groups, isSearching, isError } = useSearchSuggestions(modelIds.length > 0 ? '' : text)

  const findNames = (
    field: FilterField,
    choices: { value: string; label?: string; other?: string }[]
  ) =>
    typed.length < 2
      ? []
      : choices
          .filter(({ label = '', other = '' }) =>
            `${label} ${other}`.toLowerCase().includes(typed.toLowerCase())
          )
          .slice(0, MAX_NAMES)
          .map(({ value, label = value }) => ({ filter: { field, value, label } }))

  const allGroups: SuggestionGroup[] = [
    {
      label: 'Models',
      suggestions: [
        ...(reference
          ? [{ filter: { field: 'pmid' as const, value: reference, label: reference } }]
          : []),
        { filter: { field: 'title', value: typed, label: `“${typed}”` }, hint: 'in the title' },
      ],
    },
    {
      label: 'Contributors',
      suggestions: findNames(
        'contributor',
        contributors.map(({ uri, name }) => ({ value: uri, label: name }))
      ),
    },
    {
      label: 'Groups',
      suggestions: findNames(
        'group',
        userGroups.map(({ id, label, shorthand }) => ({ value: id, label, other: shorthand }))
      ),
    },
    ...groups.map(({ label, field, terms }) => ({
      label,
      suggestions: terms.map(term => ({
        filter: { field, value: term.id, label: term.label },
        hint: term.id,
      })),
    })),
  ]
  const suggestionGroups = allGroups.filter(({ suggestions }) => suggestions.length > 0)
  const filterByKey = new Map(
    suggestionGroups.flatMap(({ suggestions }) =>
      suggestions.map(({ filter }) => [getKey(filter), filter])
    )
  )

  // So Enter takes the first one, whatever else is found in the meantime.
  const { selectFirstOption } = combobox
  useEffect(() => {
    if (typed) selectFirstOption()
  }, [typed, selectFirstOption])

  const choose = (key: string) => {
    const filter = filterByKey.get(key)
    if (key === OPEN_IDS) onOpenIds(modelIds)
    else if (filter) onChoose(filter)
    combobox.closeDropdown()
    setText('')
  }

  return (
    <Combobox
      store={combobox}
      onOptionSubmit={choose}
      position="bottom-start"
      radius={16}
      shadow="xl"
      classNames={{
        option: 'data-combobox-selected:bg-primary-50 data-combobox-selected:text-ink',
      }}
    >
      <Combobox.Target>
        <TextInput
          size="md"
          radius="xl"
          data-autofocus
          aria-label="Find models"
          placeholder="Gene, term, chemical, contributor, group, title, PMID or model IDs"
          leftSection={<TbSearch size={19} className="text-accent-700" />}
          value={text}
          onChange={event => {
            setText(event.currentTarget.value)
            combobox.openDropdown()
          }}
          // The first Escape only clears the field. The popup looks for this.
          data-mantine-stop-propagation={typed ? 'true' : undefined}
          onKeyDown={event => {
            if (event.key !== 'Escape') return
            setText('')
            combobox.closeDropdown()
          }}
        />
      </Combobox.Target>
      <Combobox.Dropdown hidden={!typed} className="text-ink">
        <Combobox.Options className="max-h-[55vh] overflow-y-auto p-1">
          {modelIds.length > 0 ? (
            <Combobox.Option value={OPEN_IDS}>
              Open {modelIds.length === 1 ? 'this model' : `these ${modelIds.length} models`}
            </Combobox.Option>
          ) : (
            suggestionGroups.map(({ label, suggestions }) => (
              <Combobox.Group key={label} label={label}>
                {suggestions.map(({ filter, hint }) => (
                  <Combobox.Option key={getKey(filter)} value={getKey(filter)}>
                    {filter.label} <span className="text-xs text-ink-soft">{hint}</span>
                  </Combobox.Option>
                ))}
              </Combobox.Group>
            ))
          )}
          {isSearching && <p className="px-3 py-2 text-xs text-ink-soft">Searching...</p>}
          {isError && (
            <p className="px-3 py-2 text-xs text-red-700">Couldn&apos;t search all terms.</p>
          )}
        </Combobox.Options>
      </Combobox.Dropdown>
    </Combobox>
  )
}

export default ModelSearchField
