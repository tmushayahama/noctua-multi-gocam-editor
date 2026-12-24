import type React from 'react'
import { Button } from '@mantine/core'
import { useAppDispatch } from '@/app/hooks'
import { SelectionActions } from '@/features/editing/components/EditActions'
import { ModelLine } from '@/features/gocam/components/ModelColors'
import type { GraphModel } from '@/features/gocam/models/cam'
import type { JoinRule } from '@/features/gocam/models/joinOptions'
import { getModelIds } from '@/features/gocam/services/copies'
import type { JoinedActivity } from '@/features/gocam/services/joinServices'
import { getBoxLabel } from '@/features/gocam/services/joinServices'
import type { NearMiss } from '@/features/gocam/services/nearMisses'
import { getDifferences } from '@/features/gocam/services/nearMisses'
import { UNIT_FIELDS } from '@/features/gocam/services/unitFields'
import { NEAR_MISS_COLOR } from '../graph/colors'
import { treatAsSame } from '../slices/viewSlice'
import { Badge, DetailRow } from './DetailParts'

interface NearMissDetailsProps {
  boxes: [JoinedActivity, JoinedActivity]
  nearMiss: NearMiss
  rule: JoinRule
  models: GraphModel[]
}

/** What differs between two boxes that are nearly the same, and what to do about it. */
const NearMissDetails: React.FC<NearMissDetailsProps> = ({ boxes, nearMiss, rule, models }) => {
  const dispatch = useAppDispatch()
  const [a, b] = boxes

  return (
    <>
      <h3
        className="border-l-4 pl-3 font-display text-xl leading-tight font-bold break-words"
        style={{ borderColor: NEAR_MISS_COLOR.line }}
      >
        {getBoxLabel(a)}: nearly the same
      </h3>
      <p className="text-[13px] leading-snug">
        These two boxes have the same enabler and function. They are apart because:{' '}
        <b>{nearMiss.reasons.join(', ')}</b>.
      </p>
      <SelectionActions boxes={boxes} />
      <div className="flex flex-col gap-1.5">
        <Button
          variant="default"
          onClick={() =>
            dispatch(treatAsSame([...a.activities, ...b.activities].map(({ uid }) => uid)))
          }
        >
          Treat as same (this view only)
        </Button>
        <p className="text-xs text-ink-soft">
          This changes the drawing, not the models. If a term is wrong, use "Change a term".
        </p>
      </div>
      <div>
        {getDifferences(a, b, rule).map(({ field, terms, keepsApart }) => (
          <DetailRow
            key={field}
            label={
              <>
                {UNIT_FIELDS[field]}
                <Badge tone={keepsApart ? 'danger' : 'quiet'}>
                  {keepsApart ? 'Keeps them apart' : 'Ignored'}
                </Badge>
              </>
            }
          >
            {terms.map((labels, index) => (
              <p key={index} className="py-0.5 break-words">
                <span className="text-xs text-ink-soft">Box {index + 1}: </span>
                {labels.join(', ') || 'None given'}
              </p>
            ))}
          </DetailRow>
        ))}
      </div>
      {boxes.map((box, index) => (
        <section key={box.uid} className="flex flex-col gap-2.5">
          <h4 className="text-[13px] font-bold">Box {index + 1}</h4>
          {getModelIds(box.activities).map(modelId => (
            <ModelLine key={modelId} modelId={modelId} models={models} />
          ))}
        </section>
      ))}
    </>
  )
}

export default NearMissDetails
