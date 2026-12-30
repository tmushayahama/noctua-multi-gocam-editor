import type React from 'react'
import { ModelActions } from '@/features/editing/components/EditActions'
import { ModelLine, ModelBeads, UnitName } from '@/features/gocam/components/ModelColors'
import type { GraphModel } from '@/features/gocam/models/cam'
import { getCopyDifference, getCopyName, getModelIds } from '@/features/gocam/services/copies'
import type { JoinedEdge, JoinedGraph } from '@/features/gocam/services/joinServices'
import { findBoxes, getBoxLabel } from '@/features/gocam/services/joinServices'
import { getRelationStyle } from '../graph/relationStyles'
import EvidenceList from './EvidenceList'

interface ArrowDetailsProps {
  arrow: JoinedEdge
  graph: JoinedGraph
  models: GraphModel[]
}

/** The models behind an arrow, and the evidence each of them gives. */
const ArrowDetails: React.FC<ArrowDetailsProps> = ({ arrow, graph, models }) => {
  const { label, sourceId, targetId, edges } = arrow
  const getName = (uid: string) => findBoxes(graph, [uid]).map(getBoxLabel)[0] ?? ''
  const modelIds = getModelIds(edges)
  /** "GNB5 Hsap copy 2 (Inputs: RGS7 Hsap)", or nothing when its model has only one. */
  const getCopy = (uid: string) => {
    const [box] = findBoxes(graph, [uid])
    const copyName = box && getCopyName(box.activities, uid)
    if (!copyName) return null
    const difference = getCopyDifference(box.activities, uid)
    return `${getBoxLabel(box)} ${copyName}${difference && ` (${difference})`}`
  }

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-2">
        <h3
          className="border-l-4 pl-3 font-display text-xl leading-tight font-bold break-words"
          style={{ borderColor: getRelationStyle(arrow.id).color.line }}
        >
          {label}
        </h3>
        <p className="text-[13px]">
          From{' '}
          <b>
            <UnitName label={getName(sourceId)} />
          </b>{' '}
          to{' '}
          <b>
            <UnitName label={getName(targetId)} />
          </b>
        </p>
        <p className="flex items-center gap-2 text-xs text-ink-soft">
          <ModelBeads modelIds={modelIds} />
          <span>{modelIds.length === 1 ? '1 model' : `${modelIds.length} models`}</span>
        </p>
      </header>
      <section>
        <ul className="flex flex-col gap-3">
          {edges.map(edge => {
            const { uid, modelId, evidence } = edge
            const title = models.find(({ id }) => id === modelId)?.title || modelId
            const from = getCopy(edge.sourceId)
            const to = getCopy(edge.targetId)
            const copies = [from && `from ${from}`, to && `to ${to}`].filter(Boolean).join(' ')
            return (
              <li key={uid}>
                <ModelLine modelId={modelId} models={models}>
                  <div className="mt-1 flex flex-col gap-1.5">
                    {copies && <p className="text-xs first-letter:uppercase">{copies}</p>}
                    <EvidenceList evidence={evidence} />
                    <ModelActions
                      modelId={modelId}
                      where={[title, copies].filter(Boolean).join(', ')}
                      uid={uid}
                      item="Relation"
                    />
                  </div>
                </ModelLine>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}

export default ArrowDetails
