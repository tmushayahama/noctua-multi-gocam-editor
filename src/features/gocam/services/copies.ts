import type { Activity } from '../models/cam'
import type { UnitField } from './unitFields'
import { getFieldKey, getTermLabel, getUnitFields, UNIT_FIELDS } from './unitFields'

// A model can have the same unit more than once. All of its copies are drawn in one box.

/** The models of these units or relations, each once. */
export const getModelIds = (items: { modelId: string }[]) => [
  ...new Set(items.map(({ modelId }) => modelId)),
]

/** The most copies that one model has in a box. */
export const getCopyCount = (activities: Activity[]) =>
  Math.max(
    ...getModelIds(activities).map(id => activities.filter(({ modelId }) => modelId === id).length)
  )

/** "8 models", "×2" when a model has it twice, or both. Empty for a single unit. */
export const getCountLabel = (activities: Activity[]) => {
  const modelCount = getModelIds(activities).length
  const copyCount = getCopyCount(activities)
  return [modelCount > 1 && `${modelCount} models`, copyCount > 1 && `×${copyCount}`]
    .filter(Boolean)
    .join(', ')
}

const getCopies = (activities: Activity[], uid: string) => {
  const modelId = activities.find(activity => activity.uid === uid)?.modelId
  return activities.filter(activity => activity.modelId === modelId)
}

/** "copy 2", or empty for the only one its model has among these. */
export const getCopyName = (activities: Activity[], uid: string) => {
  const copies = getCopies(activities, uid)
  return copies.length > 1 ? `copy ${copies.findIndex(copy => copy.uid === uid) + 1}` : ''
}

/** What sets a copy apart from the others in its model, such as "Inputs: RGS7 Hsap". */
export const getCopyDifference = (activities: Activity[], uid: string) => {
  const copies = getCopies(activities, uid)
  const copy = copies.find(copy => copy.uid === uid)
  if (!copy) return ''
  const fields = getUnitFields(copy)
  return (Object.keys(UNIT_FIELDS) as UnitField[])
    .filter(field => new Set(copies.map(other => getFieldKey(other, field))).size > 1)
    .map(field => {
      const terms = fields[field].map(({ node }) => getTermLabel(node))
      return `${UNIT_FIELDS[field]}: ${terms.join(', ') || 'none'}`
    })
    .join('; ')
}
