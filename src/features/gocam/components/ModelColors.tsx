import type React from 'react'
import type { ReactNode } from 'react'
import { getModelBead, getModelChip } from '@/features/pathway/graph/colors'
import { useOpenModels } from '../hooks/useOpenModels'
import type { GraphModel } from '../models/cam'
import { splitName } from '../services/names'

interface ModelBeadsProps {
  modelIds: string[]
  /** Leaves a gap in the row for each of these that is not in `modelIds`. */
  among?: string[]
}

/** The colors of some models, as on the boxes of the graph. */
export const ModelBeads: React.FC<ModelBeadsProps> = ({ modelIds, among = modelIds }) => {
  const { modelIds: openIds } = useOpenModels()
  return (
    <span className="inline-flex shrink-0 gap-[3px]" aria-hidden="true">
      {openIds.map(
        (id, index) =>
          among.includes(id) && (
            <span
              key={id}
              className={`rounded-full ${among.length > 8 ? 'h-[7px] w-[7px]' : 'h-2.5 w-2.5'}`}
              style={{
                background: modelIds.includes(id) ? getModelBead(index) : 'var(--color-line)',
              }}
            />
          )
      )}
    </span>
  )
}

/** The number of a model in its color, as on the boxes. `index` is its place in the list of models. */
export const ModelCell: React.FC<{ index: number; className?: string }> = ({
  index,
  className = '',
}) => (
  <span
    className={`flex h-6 w-7 shrink-0 items-center justify-center rounded-md text-xs font-bold text-white tabular-nums ${className}`}
    style={{ background: getModelChip(index) }}
    aria-hidden="true"
  >
    {index + 1}
  </span>
)

interface ModelLineProps {
  modelId: string
  models: GraphModel[]
  children?: ReactNode
}

/** A model in a list, with its color and title. */
export const ModelLine: React.FC<ModelLineProps> = ({ modelId, models, children }) => {
  const { modelIds } = useOpenModels()
  return (
    <div className="flex gap-2.5">
      <ModelCell index={modelIds.indexOf(modelId)} />
      <div className="min-w-0 flex-1 text-[13px] leading-snug break-words">
        {models.find(({ id }) => id === modelId)?.title || modelId}
        {children}
      </div>
    </div>
  )
}

/** The name of a gene product, with its species code less prominent. */
export const UnitName: React.FC<{ label: string }> = ({ label }) => {
  const { name, code } = splitName(label)
  return (
    <>
      {name}
      {code && <span className="text-[0.8em] font-normal text-ink-soft"> {code}</span>}
    </>
  )
}
