import type React from 'react'
import { Button } from '@mantine/core'
import { useAppDispatch } from '@/app/hooks'
import type { GraphModel } from '@/features/gocam/models/cam'
import type { JoinRule } from '@/features/gocam/models/joinOptions'
import { getModelIds } from '@/features/gocam/services/copies'
import type { JoinedActivity } from '@/features/gocam/services/joinServices'
import { getBoxLabel } from '@/features/gocam/services/joinServices'
import type { NearMiss } from '@/features/gocam/services/nearMisses'
import { getDifferences } from '@/features/gocam/services/nearMisses'
import { UNIT_FIELDS } from '@/features/gocam/services/unitFields'
import { treatAsSame } from '../slices/viewSlice'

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
  const getTitles = ({ activities }: JoinedActivity) =>
    getModelIds(activities).map(
      modelId => models.find(({ id }) => id === modelId)?.title || modelId
    )

  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-base font-bold break-words">{getBoxLabel(a)}: nearly the same</h3>
      <p className="text-sm">
        These two boxes have the same enabler and function. They are apart because:{' '}
        <b>{nearMiss.reasons.join(', ')}</b>.
      </p>
      <div className="flex flex-col items-start gap-1">
        <Button
          size="compact-xs"
          variant="default"
          onClick={() =>
            dispatch(treatAsSame([...a.activities, ...b.activities].map(({ uid }) => uid)))
          }
        >
          Treat as same (this view only)
        </Button>
        <p className="text-xs text-gray-600">
          This changes the drawing, not the models. If a term is wrong, use "Change a term".
        </p>
      </div>
      {boxes.map((box, index) => (
        <section key={box.uid}>
          <h4 className="text-xs font-bold text-gray-600">Box {index + 1}</h4>
          <ul className="text-sm">
            {getTitles(box).map(title => (
              <li key={title} className="border-b border-gray-100 py-1 break-words">
                {title}
              </li>
            ))}
          </ul>
        </section>
      ))}
      {getDifferences(a, b, rule).map(({ field, terms, keepsApart }) => (
        <section key={field}>
          <h4 className="flex items-center gap-2 text-xs font-bold text-gray-600">
            {UNIT_FIELDS[field]}
            <span
              className={`rounded border px-1 font-normal ${
                keepsApart
                  ? 'border-red-300 bg-red-100 text-red-900'
                  : 'border-gray-300 bg-gray-100 text-gray-700'
              }`}
            >
              {keepsApart ? 'Keeps them apart' : 'Ignored'}
            </span>
          </h4>
          {terms.map((labels, index) => (
            <p key={index} className="text-sm break-words">
              <span className="text-xs text-gray-600">Box {index + 1}: </span>
              {labels.join(', ') || 'None given'}
            </p>
          ))}
        </section>
      ))}
    </div>
  )
}

export default NearMissDetails
