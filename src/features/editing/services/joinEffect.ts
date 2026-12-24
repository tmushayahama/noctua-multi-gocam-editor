import type { Activity, GraphModel } from '@/features/gocam/models/cam'
import type { JoinRule } from '@/features/gocam/models/joinOptions'
import { getModelIds } from '@/features/gocam/services/copies'
import { joinModels } from '@/features/gocam/services/joinServices'

export interface JoinEffect {
  /** The models it is drawn as one box with now, and won't be. */
  leftModelIds: string[]
  /** The models it will be drawn as one box with, and isn't now. */
  joinedModelIds: string[]
  /** Its own model has the same unit, and it isn't drawn as one box with that now. */
  isNewCopy: boolean
}

/** The models of the other units in the box of a unit. */
const getCompanions = (models: GraphModel[], rule: JoinRule, { uid }: Activity) => {
  const box = joinModels(models, rule).activities.find(({ activities }) =>
    activities.some(other => other.uid === uid)
  )
  return getModelIds(box?.activities.filter(other => other.uid !== uid) ?? [])
}

/** What saving a unit does to the boxes. `before` is null for a new unit. */
export function getJoinEffect(
  models: GraphModel[],
  rule: JoinRule,
  before: Activity | null,
  after: Activity
): JoinEffect {
  const changedModels = models.map(model => {
    if (model.id !== after.modelId) return model
    const activities = before
      ? model.activities.map(activity => (activity.uid === before.uid ? after : activity))
      : [...model.activities, after]
    return { ...model, activities }
  })
  const old = before ? getCompanions(models, rule, before) : []
  const current = getCompanions(changedModels, rule, after)
  const isOther = (id: string) => id !== after.modelId
  return {
    leftModelIds: old.filter(id => isOther(id) && !current.includes(id)),
    joinedModelIds: current.filter(id => isOther(id) && !old.includes(id)),
    isNewCopy: current.includes(after.modelId) && !old.includes(after.modelId),
  }
}
