import type React from 'react'
import type { ReactNode } from 'react'
import { useState } from 'react'
import { Button, Checkbox } from '@mantine/core'
import { useAppSelector } from '@/app/hooks'
import { selectAuthUser } from '@/features/auth/slices/authSlice'
import { useUserNames } from '../hooks/useUserNames'
import type { FilterField, ModelFilter } from '../models/modelFilters'
import { addFilter } from '../models/modelFilters'
import { parseModelIds } from '../services/addressParams'
import { readReference } from '../services/modelSearchText'
import { useGetSpeciesNamesQuery } from '../slices/speciesApiSlice'
import type { Choice } from './ModelFilterFields'
import { DateField, ListField, TermField, TextField } from './ModelFilterFields'

const STATES: Choice[] = [
  { value: 'development', label: 'Development' },
  { value: 'production', label: 'Production' },
  { value: 'review', label: 'Review' },
  { value: 'delete', label: 'Delete' },
  { value: 'template', label: 'Template' },
  { value: 'internal_test', label: 'Internal test' },
]

const DATES: FilterField[] = ['exactdate', 'date', 'dateend']

const toSorted = (choices: Choice[]) => choices.sort((a, b) => a.label.localeCompare(b.label))

const toIds = (text: string) => parseModelIds(text).map(id => ({ value: id, label: id }))

const toReference = (text: string) => {
  const reference = readReference(text) ?? text.trim()
  return [{ value: reference, label: reference }]
}

const toTitle = (text: string) => [{ value: text.trim(), label: `“${text.trim()}”` }]

const Section: React.FC<{ title: string; setting?: ReactNode; children: ReactNode }> = ({
  title,
  setting,
  children,
}) => (
  <section aria-label={title}>
    <div className="mb-2 flex items-center justify-between gap-2">
      <h3 className="font-display text-sm font-semibold">{title}</h3>
      {setting}
    </div>
    <div className="flex flex-col gap-2">{children}</div>
  </section>
)

interface ModelFiltersProps {
  filters: ModelFilter[]
  onChange: (filters: ModelFilter[]) => void
  isExact: boolean
  onExactChange: (isExact: boolean) => void
}

/** A field for everything that models can be found by, in the groups of the landing page of Noctua. */
const ModelFilters: React.FC<ModelFiltersProps> = ({
  filters,
  onChange,
  isExact,
  onExactChange,
}) => {
  const user = useAppSelector(selectAuthUser)
  const { data: speciesNames = {} } = useGetSpeciesNamesQuery()
  const { contributors, groups } = useUserNames()
  const hasPeriod = filters.some(({ field }) => field === 'date' || field === 'dateend')
  const [isPeriodWanted, setIsPeriodWanted] = useState(false)
  const isPeriod = isPeriodWanted || hasPeriod

  const shared = { filters, onChange }
  const mine: ModelFilter | null = user && {
    field: 'contributor',
    value: user.uri,
    label: user.name ?? user.uri,
  }

  return (
    <div className="flex flex-col gap-3.5">
      {mine && (
        <Button
          variant="light"
          fullWidth
          onClick={() =>
            onChange(
              addFilter(
                filters.filter(({ field }) => field !== 'contributor'),
                mine
              )
            )
          }
        >
          My models
        </Button>
      )}
      <Section
        title="Annotations"
        setting={
          <Checkbox
            size="xs"
            label="Exact term"
            title="Leave out models that only have a more specific term"
            checked={isExact}
            onChange={({ currentTarget }) => onExactChange(currentTarget.checked)}
          />
        }
      >
        <TermField field="term" label="Any ontology term" {...shared} />
        <TermField field="obsolete" label="Obsolete GO term" {...shared} />
        <TermField field="gp" label="Gene product" {...shared} />
        <TermField field="chemical" label="Chemical" {...shared} />
        <TextField
          field="pmid"
          label="Reference"
          hint="PMID, DOI or GO_REF"
          splitChars={[',']}
          toChoices={toReference}
          {...shared}
        />
        <ListField
          field="taxon"
          label="Organism"
          choices={toSorted(
            Object.entries(speciesNames).map(([value, label]) => ({ value, label: label ?? value }))
          )}
          {...shared}
        />
      </Section>
      <Section title="Contributor">
        <ListField
          field="contributor"
          label="Contributor"
          choices={toSorted(
            contributors.map(({ uri, name }) => ({ value: uri, label: name ?? uri }))
          )}
          {...shared}
        />
        <ListField
          field="group"
          label="Group"
          choices={toSorted(groups.map(({ id, label }) => ({ value: id, label })))}
          {...shared}
        />
      </Section>
      <Section
        title="Date last modified"
        setting={
          <Checkbox
            size="xs"
            label="Date range"
            checked={isPeriod}
            onChange={({ currentTarget }) => {
              setIsPeriodWanted(currentTarget.checked)
              // Only the dates that can be seen count.
              if (filters.some(({ field }) => DATES.includes(field))) {
                onChange(filters.filter(({ field }) => !DATES.includes(field)))
              }
            }}
          />
        }
      >
        {isPeriod ? (
          <>
            <DateField field="date" label="Start date" toLabel={day => `From ${day}`} {...shared} />
            <DateField
              field="dateend"
              label="End date"
              toLabel={day => `Until ${day}`}
              {...shared}
            />
          </>
        ) : (
          <DateField
            field="exactdate"
            label="Exact date"
            toLabel={day => `On ${day}`}
            {...shared}
          />
        )}
      </Section>
      <Section title="Model">
        <TextField
          field="id"
          label="Model IDs"
          hint="One or more IDs"
          splitChars={[',', ' ', '\n', '\t']}
          toChoices={toIds}
          {...shared}
        />
        <TextField
          field="title"
          label="Title"
          hint="Words in the title"
          splitChars={[]}
          toChoices={toTitle}
          isSingle
          {...shared}
        />
        <ListField field="state" label="State" choices={STATES} {...shared} />
      </Section>
    </div>
  )
}

export default ModelFilters
