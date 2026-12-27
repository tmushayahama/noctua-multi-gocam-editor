import type React from 'react'
import { useState } from 'react'
import { Button, Checkbox } from '@mantine/core'
import { useGetGroupsQuery } from '@/features/users/slices/groupsApiSlice'
import { getStateColor } from '../data/stateColors'
import { useOpenModels } from '../hooks/useOpenModels'
import type { ModelFilter } from '../models/modelFilters'
import { useSearchModelsQuery } from '../slices/modelSearchApiSlice'

const PAGE_SIZE = 25

interface FoundModelsProps {
  filters: ModelFilter[]
  isExact: boolean
  onOpen: (modelIds: string[]) => void
}

/** The models that match, to open some of them together. */
const FoundModels: React.FC<FoundModelsProps> = ({ filters, isExact, onOpen }) => {
  const { modelIds: openIds } = useOpenModels()
  const { data: groups = [] } = useGetGroupsQuery()
  const [limit, setLimit] = useState(PAGE_SIZE)
  const [chosenIds, setChosenIds] = useState<string[]>([])
  const { data, isFetching, isError } = useSearchModelsQuery({ filters, isExact, limit })

  if (isError) {
    return (
      <p className="border-t border-line p-4 text-sm text-red-700">Couldn&apos;t search Noctua.</p>
    )
  }
  if (!data) return <p className="border-t border-line p-4 text-sm">Searching...</p>
  if (data.models.length === 0) {
    return <p className="border-t border-line p-4 text-sm">No models found.</p>
  }

  const { models, total } = data
  const newIds = models.map(({ id }) => id).filter(id => !openIds.includes(id))
  const isAllChosen = newIds.length > 0 && newIds.every(id => chosenIds.includes(id))

  return (
    <>
      <ul className="max-h-[45vh] overflow-y-auto border-t border-line p-2">
        {models.map(({ id, title, state, date, groups: groupIds }) => {
          const isOpen = openIds.includes(id)
          return (
            <li key={id}>
              <label
                className={`flex gap-3 rounded-xl px-2.5 py-2 ${isOpen ? 'opacity-60' : 'cursor-pointer hover:bg-canvas'}`}
              >
                <Checkbox
                  size="xs"
                  className="mt-0.5"
                  aria-label={title || id}
                  checked={isOpen || chosenIds.includes(id)}
                  disabled={isOpen}
                  onChange={({ currentTarget }) =>
                    setChosenIds(
                      currentTarget.checked
                        ? [...chosenIds, id]
                        : chosenIds.filter(chosen => chosen !== id)
                    )
                  }
                />
                <span className="min-w-0 flex-1 text-[13px] leading-snug">
                  <span className="font-medium break-words">{title || id}</span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-x-2.5 text-xs text-ink-soft">
                    <span className="flex items-center gap-1.5">
                      <span className={`h-1.5 w-1.5 rounded-full ${getStateColor(state)}`} />
                      {state}
                    </span>
                    <span>{date}</span>
                    <span>
                      {groupIds
                        .map(
                          groupId => groups.find(group => group.id === groupId)?.label ?? groupId
                        )
                        .join(', ')}
                    </span>
                    {isOpen && <b>Open</b>}
                  </span>
                </span>
              </label>
            </li>
          )
        })}
        {models.length < total && (
          <li className="p-2 text-center">
            <Button
              variant="subtle"
              loading={isFetching}
              onClick={() => setLimit(limit + PAGE_SIZE)}
            >
              Show more
            </Button>
          </li>
        )}
      </ul>
      <div className="flex items-center gap-3 border-t border-line p-3 pl-5 text-sm">
        <b className="tabular-nums">
          {total.toLocaleString()} {total === 1 ? 'model' : 'models'}
        </b>
        {newIds.length > 1 && (
          <Button
            size="compact-xs"
            variant="subtle"
            onClick={() => setChosenIds(isAllChosen ? [] : newIds)}
          >
            {isAllChosen ? 'Select none' : `Select the ${newIds.length} shown`}
          </Button>
        )}
        <Button
          className="ml-auto"
          disabled={chosenIds.length === 0}
          onClick={() => onOpen(chosenIds)}
        >
          {chosenIds.length > 1 ? `Open ${chosenIds.length} models` : 'Open'}
        </Button>
      </div>
    </>
  )
}

export default FoundModels
