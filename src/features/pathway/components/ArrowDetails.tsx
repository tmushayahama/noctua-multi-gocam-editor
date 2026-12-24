import type React from 'react'
import { ModelActions } from '@/features/editing/components/EditActions'
import type { GraphModel } from '@/features/gocam/models/cam'
import { getCopyDifference, getCopyName, getModelIds } from '@/features/gocam/services/copies'
import type { JoinedEdge, JoinedGraph } from '@/features/gocam/services/joinServices'
import { findBoxes, getBoxLabel } from '@/features/gocam/services/joinServices'
import EvidenceList from './EvidenceList'

interface ArrowDetailsProps {
  arrow: JoinedEdge
  graph: JoinedGraph
  models: GraphModel[]
}

/** The models behind an arrow, and the evidence each of them gives. */
const ArrowDetails: React.FC<ArrowDetailsProps> = ({ arrow, graph, models }) => {
  const { label, sourceId, targetId, edges } = arrow
  const getName = (uid: string) => findBoxes(graph, [uid]).map(getBoxLabel)[0]
  const modelCount = getModelIds(edges).length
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
      <h3 className="text-base font-bold break-words">{label}</h3>
      <p className="text-sm">
        From <b>{getName(sourceId)}</b> to <b>{getName(targetId)}</b>
      </p>
      <section>
        <h4 className="text-xs font-bold text-gray-600">
          {modelCount === 1 ? '1 model' : `${modelCount} models`}
        </h4>
        <ul>
          {edges.map(edge => {
            const { uid, modelId, evidence } = edge
            const title = models.find(({ id }) => id === modelId)?.title || modelId
            const from = getCopy(edge.sourceId)
            const to = getCopy(edge.targetId)
            const copies = [from && `from ${from}`, to && `to ${to}`].filter(Boolean).join(' ')
            return (
              <li
                key={uid}
                className="flex flex-col gap-1 border-b border-gray-100 py-1 text-sm break-words"
              >
                {title}
                {copies && <p className="text-xs first-letter:uppercase">{copies}</p>}
                <EvidenceList evidence={evidence} />
                <ModelActions
                  modelId={modelId}
                  where={[title, copies].filter(Boolean).join(', ')}
                  uid={uid}
                  item="Relation"
                />
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}

export default ArrowDetails
