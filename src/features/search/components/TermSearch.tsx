import type React from 'react'
import { useState } from 'react'
import { Select } from '@mantine/core'
import { useDebouncedValue } from '@mantine/hooks'
import type { Entity, Term } from '@/features/gocam/models/cam'
import { useSearchTermsQuery } from '../slices/termSearchApiSlice'

const MIN_LENGTH = 3

interface TermSearchProps {
  label: string
  value: Entity | null
  onChange: (term: Term) => void
  /** Only terms below any of these are offered. */
  rootTypeIds: string[]
  excludedRootTypeIds?: string[]
  error?: string
  disabled?: boolean
  className?: string
}

/** Find a term by its name, a synonym or its ID. */
const TermSearch: React.FC<TermSearchProps> = ({
  value,
  onChange,
  rootTypeIds,
  excludedRootTypeIds,
  ...rest
}) => {
  const [text, setText] = useState(value?.label ?? '')
  const [searched] = useDebouncedValue(text.trim(), 300)
  const isShort = searched.length < MIN_LENGTH
  const {
    currentData: results = [],
    isFetching,
    isError,
  } = useSearchTermsQuery(
    { text: searched, rootTypeIds, excludedRootTypeIds },
    { skip: isShort || searched === value?.label }
  )
  const options = results.map(({ id, label, isDisabled }) => ({
    value: id,
    label,
    disabled: isDisabled,
  }))
  // The chosen term has to be among the options for its name to be shown.
  if (value && !results.some(({ id }) => id === value.id)) {
    options.unshift({ value: value.id, label: value.label, disabled: false })
  }

  return (
    <Select
      size="xs"
      searchable
      placeholder="Search"
      data={options}
      // The server has already chosen what fits.
      filter={({ options }) => options}
      value={value?.id ?? null}
      searchValue={text}
      onSearchChange={setText}
      onChange={id => {
        const term = results.find(result => result.id === id)
        if (term) onChange({ id: term.id, label: term.label, rootTypes: term.rootTypes })
      }}
      allowDeselect={false}
      maxDropdownHeight={280}
      nothingFoundMessage={
        isShort
          ? `Type at least ${MIN_LENGTH} letters.`
          : isFetching || searched !== text.trim()
            ? 'Searching...'
            : isError
              ? "Couldn't search."
              : 'Nothing found.'
      }
      renderOption={({ option }) => (
        <div>
          {option.label} <span className="text-xs text-ink-soft">{option.value}</span>
          {option.disabled && <span className="text-xs text-red-700"> Not for annotation</span>}
        </div>
      )}
      {...rest}
    />
  )
}

export default TermSearch
