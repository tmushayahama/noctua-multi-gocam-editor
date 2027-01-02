import type React from 'react'
import { ActionIcon, Button } from '@mantine/core'
import { MdHighlight } from 'react-icons/md'
import { TbEye, TbEyeOff, TbX } from 'react-icons/tb'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import {
  selectHiddenModelIds,
  selectHighlightedModelId,
  toggleHiddenModel,
  toggleHighlightedModel,
} from '@/features/pathway/slices/viewSlice'
import { getStateColor } from '../data/stateColors'
import { ModelCell } from './ModelColors'
import { getModelErrorMessage, useGetModelQuery } from '../slices/modelApiSlice'
import { previewModel } from '../slices/modelDialogsSlice'
import { useGetSpeciesNamesQuery } from '../slices/speciesApiSlice'

interface ModelRowProps {
  modelId: string
  /** Its place in the list, which decides its color. */
  index: number
  /** Not drawn, because it is not connected. */
  isLeftOut: boolean
  onRemove: () => void
}

/** One open model. Reads the model itself, so each is loaded once and on its own. */
const ModelRow: React.FC<ModelRowProps> = ({ modelId, index, isLeftOut, onRemove }) => {
  const dispatch = useAppDispatch()
  const isHidden = useAppSelector(selectHiddenModelIds).includes(modelId)
  const isHighlighted = useAppSelector(selectHighlightedModelId) === modelId
  const { data: model, error, isFetching, refetch } = useGetModelQuery(modelId)
  const { data: speciesNames = {} } = useGetSpeciesNamesQuery()
  const name = model?.title || modelId
  const isNotDrawn = isHidden || isLeftOut

  return (
    <li
      className={`group relative flex gap-3 rounded-2xl py-2.5 pr-2 pl-2.5 focus-within:bg-canvas hover:bg-canvas ${isHighlighted ? 'bg-canvas' : ''}`}
    >
      <ModelCell index={index} className={`mt-0.5 ${isNotDrawn ? 'opacity-30' : ''}`} />
      <div className={`min-w-0 flex-1 ${isNotDrawn ? 'opacity-50' : ''}`}>
        <button
          type="button"
          className="line-clamp-2 text-left text-[13px] leading-snug font-medium hover:text-primary-600 hover:underline"
          title={name}
          onClick={() => dispatch(previewModel(modelId))}
        >
          {name}
        </button>
        {error ? (
          <div className="text-xs break-words text-red-700">
            {getModelErrorMessage(error)}{' '}
            <Button size="compact-xs" variant="default" loading={isFetching} onClick={refetch}>
              Try again
            </Button>
          </div>
        ) : !model ? (
          <div className="text-xs text-ink-soft">Loading...</div>
        ) : (
          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 text-xs text-ink-soft">
            {model.state && (
              <span className="flex items-center gap-1.5">
                <span className={`h-1.5 w-1.5 rounded-full ${getStateColor(model.state)}`} />
                {model.state}
              </span>
            )}
            <i>{model.speciesIds.map(id => speciesNames[id] ?? id).join(', ')}</i>
            {isHidden ? <span>Hidden</span> : isLeftOut && <span>Hidden, not connected</span>}
          </div>
        )}
      </div>
      <div
        className={`absolute top-1.5 right-1.5 flex rounded-md bg-white p-0.5 shadow-panel transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100 ${isHidden || isHighlighted ? '' : 'opacity-0'}`}
      >
        {model && (
          <ActionIcon
            size="sm"
            onClick={() => dispatch(toggleHiddenModel(modelId))}
            aria-label={`Hide ${name}`}
            aria-pressed={isHidden}
            title={isHidden ? 'Show' : 'Hide'}
          >
            {isHidden ? <TbEyeOff /> : <TbEye />}
          </ActionIcon>
        )}
        {model && !isNotDrawn && (
          <ActionIcon
            variant={isHighlighted ? 'filled' : 'subtle'}
            color={isHighlighted ? 'primary' : 'gray'}
            size="sm"
            onClick={() => dispatch(toggleHighlightedModel(modelId))}
            aria-label={`Highlight ${name}`}
            aria-pressed={isHighlighted}
            title="Highlight"
          >
            <MdHighlight />
          </ActionIcon>
        )}
        <ActionIcon size="sm" onClick={onRemove} aria-label={`Remove ${name}`} title="Remove">
          <TbX />
        </ActionIcon>
      </div>
    </li>
  )
}

export default ModelRow
