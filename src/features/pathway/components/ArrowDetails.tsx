import type React from 'react'
import { ModelActions } from '@/features/editing/components/EditActions'
import type { GraphModel } from '@/features/gocam/models/cam'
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

  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-base font-bold break-words">{label}</h3>
      <p className="text-sm">
        From <b>{getName(sourceId)}</b> to <b>{getName(targetId)}</b>
      </p>
      <section>
        <h4 className="text-xs font-bold text-gray-600">
          {edges.length === 1 ? '1 model' : `${edges.length} models`}
        </h4>
        <ul>
          {edges.map(({ uid, modelId, evidence }) => {
            const title = models.find(({ id }) => id === modelId)?.title || modelId
            return (
              <li
                key={uid}
                className="flex flex-col gap-1 border-b border-gray-100 py-1 text-sm break-words"
              >
                {title}
                <EvidenceList evidence={evidence} />
                <ModelActions modelId={modelId} modelTitle={title} uid={uid} item="Relation" />
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}

export default ArrowDetails
