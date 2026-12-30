import type React from 'react'
import { ModelCell } from '@/features/gocam/components/ModelColors'
import { useOpenModels } from '@/features/gocam/hooks/useOpenModels'
import type { GraphModel } from '@/features/gocam/models/cam'
import type { ModelPair } from '@/features/gocam/services/modelPairs'
import { getModelPairs, getPairKey } from '@/features/gocam/services/modelPairs'
import type { DrawnGraph } from '../graph/camCanvas'

/** More models than this don't fit in the panel, so the pairs are listed instead. */
const MAX_IN_GRID = 12
const MAX_LISTED = 10

const countOf = ({ boxUids, linkUids }: ModelPair) =>
  [
    boxUids.length > 0 && `${boxUids.length} shared`,
    linkUids.length > 0 && `${linkUids.length} ${linkUids.length === 1 ? 'link' : 'links'}`,
  ]
    .filter(Boolean)
    .join(', ')

interface ModelMatrixProps {
  graph: DrawnGraph
  /** The models in the graph. */
  models: GraphModel[]
  onShow: (uids: string[]) => void
}

/** How much every two models have in common. A click selects it. */
const ModelMatrix: React.FC<ModelMatrixProps> = ({ graph, models, onShow }) => {
  const { modelIds: openIds } = useOpenModels()
  const pairs = getModelPairs(graph)
  if (models.length < 2 || pairs.size === 0) return null

  const getIndex = (modelId: string) => openIds.indexOf(modelId)
  const getName = ({ modelIds }: ModelPair) =>
    modelIds
      .map(id => getIndex(id) + 1)
      .sort((a, b) => a - b)
      .join(' and ')
  const show = ({ boxUids, linkUids }: ModelPair) => onShow([...boxUids, ...linkUids])
  const most = Math.max(...[...pairs.values()].map(({ boxUids }) => boxUids.length), 1)
  /** Gold, the more the stronger. Dotted when it is only what the app works out. */
  const getLook = ({ boxUids }: ModelPair) =>
    boxUids.length > 0
      ? {
          background: `color-mix(in srgb, var(--color-accent-400) ${25 + (75 * boxUids.length) / most}%, white)`,
        }
      : { border: '2px dotted var(--color-accent-700)' }

  return (
    <section>
      <h3 className="mb-2 font-display text-lg font-bold">How the models connect</h3>
      {models.length <= MAX_IN_GRID ? (
        <>
          <div
            className="grid gap-1"
            style={{ gridTemplateColumns: `repeat(${models.length}, minmax(0, 2.75rem))` }}
          >
            {models.flatMap((model, row) =>
              models.map((other, column) => {
                if (column > row) return <span key={`${model.id} ${other.id}`} />
                if (column === row) {
                  return (
                    <span
                      key={model.id}
                      className="flex h-8 items-center justify-center"
                      title={model.title}
                    >
                      <ModelCell index={getIndex(model.id)} />
                    </span>
                  )
                }
                const pair = pairs.get(getPairKey(model.id, other.id))
                if (!pair) {
                  return (
                    <span key={`${model.id} ${other.id}`} className="h-8 rounded-md bg-canvas" />
                  )
                }
                return (
                  <button
                    key={`${model.id} ${other.id}`}
                    type="button"
                    className="h-8 rounded-md text-xs font-bold text-[#4a3200] tabular-nums outline-offset-1 hover:outline-2 hover:outline-primary-500"
                    style={getLook(pair)}
                    title={`Models ${getName(pair)}: ${countOf(pair)}`}
                    aria-label={`Models ${getName(pair)}: ${countOf(pair)}`}
                    onClick={() => show(pair)}
                  >
                    {pair.boxUids.length || pair.linkUids.length}
                  </button>
                )
              })
            )}
          </div>
          <p className="mt-2 text-xs text-ink-soft">
            Boxes that two models share. Dotted: only links. Click one to see them.
          </p>
        </>
      ) : (
        <ul className="-mx-2">
          {[...pairs.values()]
            .toSorted(
              (a, b) => b.boxUids.length - a.boxUids.length || b.linkUids.length - a.linkUids.length
            )
            .slice(0, MAX_LISTED)
            .map(pair => (
              <li key={pair.modelIds.join(' ')}>
                <button
                  type="button"
                  className="flex w-full items-center gap-1.5 rounded-xl px-2 py-1 text-left text-[13px] hover:bg-canvas"
                  aria-label={`Models ${getName(pair)}: ${countOf(pair)}`}
                  onClick={() => show(pair)}
                >
                  {pair.modelIds
                    .map(getIndex)
                    .sort((a, b) => a - b)
                    .map(index => (
                      <ModelCell key={index} index={index} />
                    ))}
                  <span className="ml-1">{countOf(pair)}</span>
                </button>
              </li>
            ))}
        </ul>
      )}
    </section>
  )
}

export default ModelMatrix
