import type React from 'react'
import { useState } from 'react'
import { Button, Checkbox } from '@mantine/core'
import { MAX_OPEN_MODELS } from '../data/limits'
import { getStateColor } from '../data/stateColors'
import { useOpenModels } from '../hooks/useOpenModels'
import { useUserNames } from '../hooks/useUserNames'
import type { ModelFilter } from '../models/modelFilters'
import type { ListedModel } from '../models/savedList'
import { useSearchModelsQuery } from '../slices/modelSearchApiSlice'

const PAGE_SIZE = 25

interface FoundModelsProps {
  filters: ModelFilter[]
  isExact: boolean
  chosen: ListedModel[]
  onChosenChange: (chosen: ListedModel[]) => void
  /** The model in the preview. The first one, as long as none is. */
  previewedId: string | null
  onPreview: (modelId: string) => void
}

/** The models that match, to tick some and look at one. */
const FoundModels: React.FC<FoundModelsProps> = ({
  filters,
  isExact,
  chosen,
  onChosenChange,
  previewedId,
  onPreview,
}) => {
  const { modelIds: openIds } = useOpenModels()
  const { getContributorNames, getGroupNames } = useUserNames()
  const [limit, setLimit] = useState(PAGE_SIZE)
  const { data, isFetching, isError } = useSearchModelsQuery({ filters, isExact, limit })

  if (isError) return <p className="p-5 text-sm text-red-700">Couldn&apos;t search Noctua.</p>
  if (!data) return <p className="p-5 text-sm">Searching...</p>
  if (data.models.length === 0) return <p className="p-5 text-sm">No models found.</p>

  const { models, total } = data
  const isChosen = (id: string) => chosen.some(model => model.id === id)
  const free = models.filter(({ id }) => !openIds.includes(id))
  const others = chosen.filter(({ id }) => free.every(model => model.id !== id))
  const fitting = free.slice(0, MAX_OPEN_MODELS - others.length)
  const isAllChosen = fitting.every(({ id }) => isChosen(id))
  const isFull = chosen.length >= MAX_OPEN_MODELS

  return (
    <>
      <div className="flex min-h-10 items-center gap-2 border-b border-line px-5 text-sm">
        <b className="tabular-nums">
          {total.toLocaleString()} {total === 1 ? 'model' : 'models'}
        </b>
        <span className="text-ink-soft">latest first</span>
        {fitting.length > 1 && (
          <Button
            size="compact-xs"
            variant="subtle"
            className="ml-auto"
            onClick={() =>
              onChosenChange([
                ...others,
                ...(isAllChosen
                  ? []
                  : fitting.map(({ id, title, state }) => ({ id, title, state }))),
              ])
            }
          >
            {isAllChosen
              ? 'Select none of these'
              : `Select ${fitting.length < free.length ? 'the first' : 'these'} ${fitting.length}`}
          </Button>
        )}
      </div>
      <ul className="min-h-0 flex-1 overflow-y-auto p-2">
        {models.map(({ id, title, state, date, groups, contributors }, index) => {
          const isOpen = openIds.includes(id)
          const isPreviewed = previewedId ? previewedId === id : index === 0
          return (
            <li
              key={id}
              className={`flex gap-3 rounded-xl px-3 ${isPreviewed ? 'bg-primary-50' : 'hover:bg-canvas'}`}
            >
              <Checkbox
                size="xs"
                className="mt-2.5"
                aria-label={title || id}
                checked={isOpen || isChosen(id)}
                disabled={isOpen || (isFull && !isChosen(id))}
                onChange={({ currentTarget }) =>
                  onChosenChange(
                    currentTarget.checked
                      ? [...chosen, { id, title, state }]
                      : chosen.filter(model => model.id !== id)
                  )
                }
              />
              <button
                type="button"
                className="min-w-0 flex-1 py-2 text-left text-[13px] leading-snug"
                aria-label={`Preview ${title || id}`}
                aria-pressed={isPreviewed}
                onClick={() => onPreview(id)}
              >
                <span className="font-medium break-words">{title || id}</span>
                <span className="mt-0.5 flex flex-wrap items-center gap-x-2.5 text-xs text-ink-soft">
                  <span className="flex items-center gap-1.5">
                    <span className={`h-1.5 w-1.5 rounded-full ${getStateColor(state)}`} />
                    {state}
                  </span>
                  <span>{date}</span>
                  <span>
                    {[...getContributorNames(contributors ?? []), ...getGroupNames(groups)].join(
                      ', '
                    )}
                  </span>
                  {isOpen && <b className="text-primary-600">Open</b>}
                </span>
              </button>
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
    </>
  )
}

export default FoundModels
