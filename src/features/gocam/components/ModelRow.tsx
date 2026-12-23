import type React from 'react'
import { ActionIcon } from '@mantine/core'
import { IoClose } from 'react-icons/io5'
import { getStateColor } from '../data/stateColors'
import { getModelErrorMessage, useGetModelQuery } from '../slices/modelApiSlice'

interface ModelRowProps {
  modelId: string
  onRemove: () => void
}

/** One open model. Reads the model itself, so each is loaded once and on its own. */
const ModelRow: React.FC<ModelRowProps> = ({ modelId, onRemove }) => {
  const { data: model, error } = useGetModelQuery(modelId)
  const name = model?.title || modelId

  return (
    <li className="flex items-start gap-2 border-b border-gray-200 px-3 py-2">
      <div className="min-w-0 flex-1">
        <div className="text-sm break-words">{name}</div>
        {error ? (
          <div className="text-xs break-words text-red-700">{getModelErrorMessage(error)}</div>
        ) : !model ? (
          <div className="text-xs text-gray-600">Loading...</div>
        ) : (
          model.state && (
            <span
              className={`inline-block rounded border px-1.5 text-2xs ${getStateColor(model.state)}`}
            >
              {model.state}
            </span>
          )
        )}
      </div>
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
