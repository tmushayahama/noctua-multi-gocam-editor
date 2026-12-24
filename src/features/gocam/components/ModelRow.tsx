import type React from 'react'
import { ActionIcon } from '@mantine/core'
import { IoClose } from 'react-icons/io5'
import { MdHighlight, MdVisibility, MdVisibilityOff } from 'react-icons/md'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { getModelColor } from '@/features/pathway/graph/colors'
import { useGraphOptions } from '@/features/pathway/hooks/useGraphOptions'
import {
  selectColorBy,
  selectHiddenModelIds,
  selectHighlightedModelId,
  toggleHiddenModel,
  toggleHighlightedModel,
} from '@/features/pathway/slices/viewSlice'
import { getStateColor } from '../data/stateColors'
import { getModelErrorMessage, useGetModelQuery } from '../slices/modelApiSlice'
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
  const { layout } = useGraphOptions()
  const colorBy = useAppSelector(selectColorBy)
  const isHidden = useAppSelector(selectHiddenModelIds).includes(modelId)
  const isHighlighted = useAppSelector(selectHighlightedModelId) === modelId
  const { data: model, error } = useGetModelQuery(modelId)
  const { data: speciesNames = {} } = useGetSpeciesNamesQuery()
  const name = model?.title || modelId

  return (
    <li className="flex items-start gap-2 border-b border-gray-200 px-3 py-2">
      {(colorBy === 'model' || layout === 'models') && (
        <span
          className="mt-1 h-3 w-3 shrink-0 rounded-sm border border-gray-400"
          style={{ background: getModelColor(index) }}
        />
      )}
      <div className={`min-w-0 flex-1 ${isHidden || isLeftOut ? 'opacity-50' : ''}`}>
        <div className="text-sm break-words">{name}</div>
        {error ? (
          <div className="text-xs break-words text-red-700">{getModelErrorMessage(error)}</div>
        ) : !model ? (
          <div className="text-xs text-gray-600">Loading...</div>
        ) : (
          <div className="flex flex-wrap items-center gap-x-2">
            {model.state && (
              <span className={`rounded border px-1.5 text-2xs ${getStateColor(model.state)}`}>
                {model.state}
              </span>
            )}
            <span className="text-xs text-gray-600">
              {model.speciesIds.map(id => speciesNames[id] ?? id).join(', ')}
            </span>
            {isHidden ? (
              <span className="text-xs">Hidden</span>
            ) : (
              isLeftOut && <span className="text-xs">Hidden, not connected</span>
            )}
          </div>
        )}
      </div>
      {model && (
        <ActionIcon
          variant="subtle"
          color="gray"
          size="sm"
          onClick={() => dispatch(toggleHiddenModel(modelId))}
          aria-label={`Hide ${name}`}
          aria-pressed={isHidden}
        >
          {isHidden ? <MdVisibilityOff /> : <MdVisibility />}
        </ActionIcon>
      )}
      {model && !isHidden && !isLeftOut && (
        <ActionIcon
          variant={isHighlighted ? 'filled' : 'subtle'}
          color={isHighlighted ? 'primary' : 'gray'}
          size="sm"
          onClick={() => dispatch(toggleHighlightedModel(modelId))}
          aria-label={`Highlight ${name}`}
          aria-pressed={isHighlighted}
        >
          <MdHighlight />
        </ActionIcon>
      )}
      <ActionIcon
        variant="subtle"
        color="gray"
        size="sm"
        onClick={onRemove}
        aria-label={`Remove ${name}`}
      >
        <IoClose />
      </ActionIcon>
    </li>
  )
}

export default ModelRow
