import type React from 'react'
import { ModelLine } from '@/features/gocam/components/ModelColors'
import type { GraphModel } from '@/features/gocam/models/cam'
import { getModelIds } from '@/features/gocam/services/copies'
import type { JoinedActivity } from '@/features/gocam/services/joinServices'
import { getBoxLabel } from '@/features/gocam/services/joinServices'
import type { NearMiss } from '@/features/gocam/services/nearMisses'
import { getCellTypeLabel, getTermLabel, getUnitFields } from '@/features/gocam/services/unitFields'
import { NEAR_MISS_COLOR } from '../graph/colors'
import { DetailRow } from './DetailParts'

interface ChemicalNearMissDetailsProps {
  boxes: JoinedActivity[]
  nearMiss: NearMiss
  models: GraphModel[]
}

/** Two molecules that are not linked, because one could be in several cell types. */
const ChemicalNearMissDetails: React.FC<ChemicalNearMissDetailsProps> = ({
  boxes,
  nearMiss,
  models,
}) => (
  <>
    <h3
      className="border-l-4 pl-3 font-display text-xl leading-tight font-bold break-words"
      style={{ borderColor: NEAR_MISS_COLOR.line }}
    >
      {getBoxLabel(boxes[0])}: nearly linked
    </h3>
    <p className="text-[13px] leading-snug">
      One model makes this chemical and another uses it. They are not linked because:{' '}
      <b>{nearMiss.reasons.join(', ')}</b>. It could be in several.
    </p>
    {boxes.map(({ uid, activities }, index) => (
      <section key={uid} className="flex flex-col gap-2.5">
        <h4 className="text-[13px] font-bold">Molecule {index + 1}</h4>
        <div>
          <DetailRow label="Location">
            {getUnitFields(activities[0])
              .location.map(({ node }) => getTermLabel(node))
              .join(', ') || 'Not stated'}
          </DetailRow>
          <DetailRow label="Cell type">
            {getCellTypeLabel(activities[0]) || 'Not stated for the molecule'}
          </DetailRow>
        </div>
        {getModelIds(activities).map(modelId => (
          <ModelLine key={modelId} modelId={modelId} models={models} />
        ))}
      </section>
    ))}
  </>
)

export default ChemicalNearMissDetails
