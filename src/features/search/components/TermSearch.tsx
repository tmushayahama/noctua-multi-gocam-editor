import type React from 'react'
import { useState } from 'react'
import { Select } from '@mantine/core'
import type { Entity, Term } from '@/features/gocam/models/cam'
import { useTermSearch } from '../hooks/useTermSearch'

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
  const { results, message } = useTermSearch(
    text,
    { rootTypeIds, excludedRootTypeIds },
    value?.label
  )
  const options = results.map(({ id, label, isDisabled }) => ({
    value: id,
    label,
    disabled: isDisabled,
  }))
  // The chosen term has to be among the options for its name to be shown.
  const isMissing = value !== null && !results.some(({ id }) => id === value.id)
  if (isMissing) options.unshift({ value: value.id, label: value.label, disabled: false })
  const isOtherSearch = isMissing && text !== value.label

  return (
    <Select
      size="xs"
      searchable
      placeholder="Search"
      data={options}
      // The server has already chosen what fits. Without the chosen term, the message below can be seen.
      filter={({ options }) => (isOtherSearch ? options.slice(1) : options)}
      value={value?.id ?? null}
      searchValue={text}
      onSearchChange={setText}
      onChange={id => {
        const term = results.find(result => result.id === id)
        if (term) onChange({ id: term.id, label: term.label, rootTypes: term.rootTypes })
      }}
      allowDeselect={false}
      maxDropdownHeight={280}
      nothingFoundMessage={message}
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
