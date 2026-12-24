import type { JoinedActivity } from '@/features/gocam/services/joinServices'
import { getModelIds } from '@/features/gocam/services/copies'

/** What is drawn of a model itself, in the layout with a box per model. */
export interface DrawnModel {
  id: string
  title: string
  isInProduction: boolean
  /** Its place in the list, which decides its color. */
  index: number
}

/** A box, or something else that models share. */
type Shareable = Pick<JoinedActivity, 'activities'>

/** The model a box is only in, or null when models share it. */
export const getHome = ({ activities }: JoinedActivity) => {
  const modelIds = getModelIds(activities)
  return modelIds.length === 1 ? modelIds[0] : null
}

/** The model each unit is drawn in, or null when it is drawn between models. */
export const getHomes = (boxes: Iterable<JoinedActivity>) =>
  new Map(
    [...boxes].flatMap(box =>
      box.activities.map(({ uid }): [string, string | null] => [uid, getHome(box)])
    )
  )

/** The models from left to right, starting in the middle with the one that shares the most. */
export function orderModels(modelIds: string[], boxes: Shareable[]): string[] {
  const shared = boxes
    .map(({ activities }) => getModelIds(activities))
    .filter(ids => ids.length > 1)
  const countShared = (...ids: string[]) =>
    shared.filter(sharedIds => ids.every(id => sharedIds.includes(id))).length

  const remaining = modelIds.toSorted((a, b) => countShared(b) - countShared(a))
  const ordered = remaining.splice(0, 1)
  while (remaining.length > 0) {
    // Whatever shares the most with either end goes next to it.
    const candidates = remaining.flatMap(id => [
      { id, isLeft: false, count: countShared(id, ordered.at(-1)!) },
      { id, isLeft: true, count: countShared(id, ordered[0]) },
    ])
    const best = candidates.reduce((a, b) => (b.count > a.count ? b : a))
    if (best.isLeft) ordered.unshift(best.id)
    else ordered.push(best.id)
    remaining.splice(remaining.indexOf(best.id), 1)
  }
  return ordered
}

/** The model a shared box is drawn to the right of, which is left of at least one other. */
export const getGapIndex = ({ activities }: Shareable, ordered: string[]) => {
  const indexes = getModelIds(activities)
    .map(id => ordered.indexOf(id))
    .sort((a, b) => a - b)
  return indexes[Math.floor((indexes.length - 1) / 2)]
}
