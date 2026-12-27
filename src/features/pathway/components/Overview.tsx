import type React from 'react'
import { ModelBeads, UnitName } from '@/features/gocam/components/ModelColors'
import { ActivityType } from '@/features/gocam/models/cam'
import { getModelIds } from '@/features/gocam/services/copies'
import type { JoinedGraph } from '@/features/gocam/services/joinServices'
import { getBoxLabel } from '@/features/gocam/services/joinServices'
import { Protein } from './CellShapes'

const MAX_LISTED = 12

interface OverviewProps {
  graph: JoinedGraph
  onShow: (uids: string[]) => void
}

/** Shown while nothing is selected: how much is shared, and the units that most models have. */
const Overview: React.FC<OverviewProps> = ({ graph, onShow }) => {
  const units = graph.activities.filter(({ type }) => type === ActivityType.ACTIVITY)
  const shared = units
    .map(box => ({ box, modelIds: getModelIds(box.activities) }))
    .filter(({ modelIds }) => modelIds.length > 1)
    .sort((a, b) => b.modelIds.length - a.modelIds.length)
  const hint = (
    <p className="text-[13px] leading-relaxed text-ink-soft">
      Click a box or an arrow to see the models behind it. Shift and click selects several.
    </p>
  )
  if (units.length === 0) return hint

  return (
    <div className="flex flex-col gap-4">
      <p className="text-[15px] leading-snug">
        <b className="mr-0.5 font-display text-5xl font-bold tabular-nums">{shared.length}</b> of{' '}
        {units.length} units {shared.length === 1 ? 'is' : 'are'} in more than one model
      </p>
      {hint}
      {shared.length > 0 && (
        <section>
          <h3 className="mb-1.5 font-display text-lg font-bold">Where models meet</h3>
          <ul className="-mx-2">
            {shared.slice(0, MAX_LISTED).map(({ box, modelIds }) => (
              <li key={box.uid}>
                <button
                  type="button"
                  className="flex w-full items-center gap-2.5 rounded-xl px-2 py-1 text-left hover:bg-canvas"
                  onClick={() => onShow([box.uid])}
                >
                  <Protein label={getBoxLabel(box)} isShared />
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">
                    <UnitName label={getBoxLabel(box)} />
                  </span>
                  <ModelBeads modelIds={modelIds} />
                  <span className="w-4 text-right text-xs text-ink-soft tabular-nums">
                    {modelIds.length}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

export default Overview
