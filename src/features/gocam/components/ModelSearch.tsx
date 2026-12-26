import type React from 'react'
import { useEffect, useState } from 'react'
import { Combobox, TextInput, useCombobox } from '@mantine/core'
import { TbSearch } from 'react-icons/tb'
import { useOpenModels } from '../hooks/useOpenModels'
import { useSearchSuggestions } from '../hooks/useSearchSuggestions'
import type { ModelFilter } from '../models/modelFilters'
import { addFilter } from '../models/modelFilters'
import { readModelIds, readReference } from '../services/modelSearchText'
import FoundModels from './FoundModels'
import ModelFilters from './ModelFilters'

interface SuggestionGroup {
  label: string
  suggestions: { filter: ModelFilter; hint?: string }[]
}

const OPEN_IDS = 'open'

/** Finds models in all of Noctua, by what is in them or who made them, and opens them. */
const ModelSearch: React.FC = () => {
  const { addModels } = useOpenModels()
  const combobox = useCombobox({ onDropdownClose: () => combobox.resetSelectedOption() })
  const [text, setText] = useState('')
  const [filters, setFilters] = useState<ModelFilter[]>([])
  const [isExact, setIsExact] = useState(false)

  const typed = text.trim()
  const modelIds = readModelIds(typed)
  const reference = readReference(typed)
  const { groups, isSearching, isError } = useSearchSuggestions(modelIds.length > 0 ? '' : text)
  const suggestionGroups: SuggestionGroup[] = [
    {
      label: 'Models',
      suggestions: [
        ...(reference
          ? [{ filter: { param: 'pmid' as const, value: reference, label: reference } }]
          : []),
        { filter: { param: 'title', value: typed, label: `“${typed}”` }, hint: 'in the title' },
      ],
    },
    ...groups.map(({ label, param, terms }) => ({
      label,
      suggestions: terms.map(term => ({
        filter: { param, value: term.id, label: term.label },
        hint: term.id,
      })),
    })),
  ]
  const filterByKey = new Map(
    suggestionGroups.flatMap(({ suggestions }) =>
      suggestions.map(({ filter }) => [`${filter.param} ${filter.value}`, filter])
    )
  )

  // So Enter takes the first one, whatever else is found in the meantime.
  const { selectFirstOption } = combobox
  useEffect(() => {
    if (typed) selectFirstOption()
  }, [typed, selectFirstOption])

  const changeFilters = (changed: ModelFilter[]) => {
    setFilters(changed)
    if (!changed.some(({ param }) => param === 'term')) setIsExact(false)
  }

  const choose = (key: string) => {
    const filter = filterByKey.get(key)
    if (key === OPEN_IDS) {
      addModels(modelIds)
      combobox.closeDropdown()
    } else if (filter) {
      setFilters(addFilter(filters, filter))
      combobox.resetSelectedOption()
    }
    setText('')
  }

  return (
    <Combobox
      store={combobox}
      onOptionSubmit={choose}
      // Next to the field, so the Tab key goes from one to the other.
      withinPortal={false}
      width={680}
      position="bottom"
      offset={10}
      radius={20}
      shadow="xl"
      classNames={{
        option: 'data-combobox-selected:bg-primary-50 data-combobox-selected:text-ink',
      }}
    >
      <Combobox.Target>
        <TextInput
          className="w-full max-w-xl"
          size="sm"
          radius="xl"
          aria-label="Find models"
          placeholder="Find models by gene, term, title or PMID"
          leftSection={<TbSearch size={17} className="text-accent-700" />}
          rightSectionWidth={filters.length > 0 ? 74 : undefined}
          rightSection={
            filters.length > 0 && (
              <span className="rounded-full bg-accent-200 px-2 text-xs font-bold text-accent-900">
                {filters.length} {filters.length === 1 ? 'filter' : 'filters'}
              </span>
            )
          }
          value={text}
          onClick={() => combobox.openDropdown()}
          onFocus={() => combobox.openDropdown()}
          onChange={event => {
            setText(event.currentTarget.value)
            combobox.openDropdown()
          }}
        />
      </Combobox.Target>
      <Combobox.Dropdown p={0} className="max-w-[calc(100vw-2rem)] text-ink">
        {typed ? (
          <Combobox.Options className="max-h-[70vh] overflow-y-auto p-2">
            {modelIds.length > 0 ? (
              <Combobox.Option value={OPEN_IDS}>
                Open {modelIds.length === 1 ? 'this model' : `these ${modelIds.length} models`}
              </Combobox.Option>
            ) : (
              suggestionGroups.map(({ label, suggestions }) => (
                <Combobox.Group key={label} label={label}>
                  {suggestions.map(({ filter, hint }) => (
                    <Combobox.Option
                      key={`${filter.param} ${filter.value}`}
                      value={`${filter.param} ${filter.value}`}
                    >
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
        ) : (
          <>
            <ModelFilters
              filters={filters}
              onChange={changeFilters}
              isExact={isExact}
              onExactChange={setIsExact}
            />
            {filters.length > 0 && (
              <FoundModels
                key={JSON.stringify([filters, isExact])}
                filters={filters}
                isExact={isExact}
                onOpen={ids => {
                  addModels(ids)
                  combobox.closeDropdown()
                }}
              />
            )}
          </>
        )}
      </Combobox.Dropdown>
    </Combobox>
  )
}

export default ModelSearch
