import type React from 'react'
import { useState } from 'react'
import { MultiSelect, TagsInput, TextInput } from '@mantine/core'
import { useTermSearch } from '@/features/search/hooks/useTermSearch'
import { SEARCH_SCOPES } from '../data/searchScopes'
import type { FilterField, ModelFilter } from '../models/modelFilters'
import { addFilter } from '../models/modelFilters'

export interface Choice {
  value: string
  label: string
}

interface FieldProps {
  field: FilterField
  label: string
  filters: ModelFilter[]
  onChange: (filters: ModelFilter[]) => void
}

/** Of several of these one is enough. A model must have all of the others. */
const ANY_IS_ENOUGH: FilterField[] = ['contributor', 'group', 'state', 'id']

/** Wider than the field, since many names are long. */
const DROPDOWN = { width: 360, position: 'bottom-start', shadow: 'lg' } as const

const getChosen = (filters: ModelFilter[], field: FilterField) =>
  filters.filter(filter => filter.field === field)

const withChosen = (filters: ModelFilter[], field: FilterField, chosen: Choice[]) => [
  ...filters.filter(filter => filter.field !== field),
  ...chosen.map(({ value, label }) => ({ field, value, label })),
]

/** The name of a field is inside it while it is empty, and on its edge when it is not. */
const getLabelProps = (field: FilterField, label: string, count: number) => ({
  'aria-label': label,
  size: 'xs',
  label: (
    <>
      {label}
      {count > 1 && ` · ${ANY_IS_ENOUGH.includes(field) ? 'any of these' : 'all of these'}`}
    </>
  ),
  wrapperProps: { 'data-filled': count > 0 || undefined },
  classNames: {
    root: 'group relative',
    label:
      'pointer-events-none absolute top-1/2 left-2 z-10 mb-0 max-w-[85%] -translate-y-1/2 truncate bg-white px-1 text-xs font-normal text-ink-soft transition-all group-focus-within:top-0 group-focus-within:text-2xs group-focus-within:text-primary-600 group-data-filled:top-0 group-data-filled:text-2xs group-data-filled:text-primary-600',
    pill: 'bg-accent-200 font-medium text-accent-900',
    option: 'data-combobox-selected:bg-primary-50 data-combobox-selected:text-ink',
  },
})

/** Closes the list after each choice, since it lies over the next fields. */
const useDropdown = () => {
  const [isOpen, setIsOpen] = useState(false)
  return {
    close: () => setIsOpen(false),
    dropdownProps: {
      dropdownOpened: isOpen,
      onDropdownOpen: () => setIsOpen(true),
      onDropdownClose: () => setIsOpen(false),
      maxDropdownHeight: 280,
      comboboxProps: DROPDOWN,
    },
  }
}

/** Genes, terms or chemicals, found by typing a part of their name or their ID. */
export const TermField: React.FC<FieldProps & { field: keyof typeof SEARCH_SCOPES }> = ({
  field,
  label,
  filters,
  onChange,
}) => {
  const [text, setText] = useState('')
  const { close, dropdownProps } = useDropdown()
  const { results, message } = useTermSearch(text, SEARCH_SCOPES[field])
  const chosen = getChosen(filters, field)
  const labels = new Map([
    ...results.map(({ id, label }) => [id, label] as const),
    ...chosen.map(({ value, label }) => [value, label] as const),
  ])

  return (
    <MultiSelect
      {...getLabelProps(field, label, chosen.length)}
      {...dropdownProps}
      searchable
      hidePickedOptions
      // Turned on once there are results, so Enter takes the first one.
      selectFirstOptionOnChange={results.length > 0}
      data={[...labels].map(([value, label]) => ({ value, label }))}
      // The server has already chosen what fits.
      filter={({ options }) => options}
      searchValue={text}
      onSearchChange={setText}
      value={chosen.map(({ value }) => value)}
      onChange={values => {
        const choices = values.map(value => ({ value, label: labels.get(value) ?? value }))
        onChange(withChosen(filters, field, choices))
        close()
      }}
      nothingFoundMessage={message}
      renderOption={({ option }) => (
        <div className="break-words">
          {option.label} <span className="text-xs text-ink-soft">{option.value}</span>
        </div>
      )}
    />
  )
}

/** Some of a list that is known. */
export const ListField: React.FC<FieldProps & { choices: Choice[] }> = ({
  field,
  label,
  filters,
  onChange,
  choices,
}) => {
  const { close, dropdownProps } = useDropdown()
  const chosen = getChosen(filters, field)
  // Someone can be chosen who is not in the list of Noctua.
  const others = chosen.filter(({ value }) => choices.every(choice => choice.value !== value))
  const data = [...choices, ...others.map(({ value, label }) => ({ value, label }))]

  return (
    <MultiSelect
      {...getLabelProps(field, label, chosen.length)}
      {...dropdownProps}
      searchable
      hidePickedOptions
      selectFirstOptionOnChange
      data={data}
      value={chosen.map(({ value }) => value)}
      onChange={values => {
        const choices = data.filter(({ value }) => values.includes(value))
        onChange(withChosen(filters, field, choices))
        close()
      }}
      nothingFoundMessage="Nothing found"
    />
  )
}

/** What is typed or pasted, and added with Enter. */
export const TextField: React.FC<
  FieldProps & {
    hint: string
    splitChars: string[]
    toChoices: (text: string) => Choice[]
    isSingle?: boolean
  }
> = ({ field, label, filters, onChange, hint, splitChars, toChoices, isSingle = false }) => {
  const chosen = getChosen(filters, field)
  const { classNames, ...labelProps } = getLabelProps(field, label, chosen.length)

  return (
    <TagsInput
      {...labelProps}
      // Would be under the name of the field otherwise.
      classNames={{ ...classNames, inputField: 'not-focus:placeholder:text-transparent' }}
      placeholder={chosen.length === 0 ? hint : undefined}
      splitChars={splitChars}
      value={chosen.map(({ value }) => value)}
      onChange={values => {
        const choices = values.flatMap(
          value => chosen.find(filter => filter.value === value) ?? toChoices(value)
        )
        const unique = [...new Map(choices.map(choice => [choice.value, choice])).values()]
        onChange(withChosen(filters, field, isSingle ? unique.slice(-1) : unique))
      }}
    />
  )
}

/** A day. */
export const DateField: React.FC<FieldProps & { toLabel: (date: string) => string }> = ({
  field,
  label,
  filters,
  onChange,
  toLabel,
}) => {
  const value = getChosen(filters, field)[0]?.value ?? ''
  const { classNames, ...labelProps } = getLabelProps(field, label, 1)

  return (
    <TextInput
      {...labelProps}
      classNames={{ root: classNames.root, label: classNames.label }}
      type="date"
      // Or a year can have six digits.
      max="9999-12-31"
      value={value}
      onChange={({ currentTarget: { value } }) =>
        onChange(
          value
            ? addFilter(filters, { field, value, label: toLabel(value) })
            : withChosen(filters, field, [])
        )
      }
    />
  )
}
