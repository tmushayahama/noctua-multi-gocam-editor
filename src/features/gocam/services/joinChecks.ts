import { ActivityType } from '../models/cam'
import type { JoinOption } from '../models/joinOptions'
import { JOIN_OPTIONS } from '../models/joinOptions'
import type { JoinedActivity, JoinedGraph } from './joinServices'
import { getBoxLabel, getFunctionKey, getProcessKey } from './joinServices'
import type { UnitField } from './unitFields'
import { getFieldKey, getTermKey } from './unitFields'

export interface JoinCheck {
  uid: string
  /** The enabler. */
  label: string
  reasons: string[]
  boxUids: string[]
}

/** The models behind a box do not all give the same terms for this field. */
export const modelsDiffer = ({ activities }: JoinedActivity, field: UnitField) =>
  new Set(activities.map(activity => getFieldKey(activity, field))).size > 1

/** Why boxes with the same enabler are apart. */
const getApartReasons = (boxes: JoinedActivity[], options: JoinOption[]): string[] => {
  const units = boxes.map(box => box.activities[0])
  const differ = (keys: string[]) => new Set(keys.filter(Boolean)).size > 1
  const functions = units.map(getFunctionKey)
  const processes = units.map(getProcessKey)
  const reasons = [
    differ(functions) && 'Function differs',
    differ(processes) && 'Process differs',
    [...functions, ...processes].includes('') && 'Function or process missing',
    ...options.map(option => {
      const { fields, reason } = JOIN_OPTIONS[option]
      const hasDifference = fields.some(
        field => new Set(units.map(unit => getFieldKey(unit, field))).size > 1
      )
      return hasDifference && reason
    }),
  ].filter(reason => typeof reason === 'string')
  // Nothing differs, so what kept them apart is that a model has the unit twice.
  return reasons.length > 0 ? reasons : ['Twice in one model']
}

/** Units that share an enabler but did not join, and shared boxes that mix different things. */
export function getJoinChecks({ activities }: JoinedGraph, options: JoinOption[]): JoinCheck[] {
  const units = activities.filter(({ type }) => type === ActivityType.ACTIVITY)

  const boxesByEnabler = new Map<string, JoinedActivity[]>()
  for (const box of units) {
    const { enabledBy } = box.activities[0]
    if (!enabledBy?.id) continue
    const key = getTermKey(enabledBy)
    boxesByEnabler.set(key, [...(boxesByEnabler.get(key) ?? []), box])
  }
  const apart = [...boxesByEnabler].flatMap(([key, boxes]) => {
    const modelIds = new Set(boxes.flatMap(box => box.activities.map(({ modelId }) => modelId)))
    // Two boxes of a single model were never candidates to join.
    if (boxes.length < 2 || modelIds.size < 2) return []
    return {
      uid: `apart ${key}`,
      label: getBoxLabel(boxes[0]),
      reasons: getApartReasons(boxes, options),
      boxUids: boxes.map(({ uid }) => uid),
    }
  })

  const mixed = units.flatMap(box => {
    const reasons = [
      ...(modelsDiffer(box, 'cellType') ? ['Mixed cell types'] : []),
      ...(modelsDiffer(box, 'components') ? ['Mixed components'] : []),
    ]
    if (reasons.length === 0) return []
    return { uid: `mixed ${box.uid}`, label: getBoxLabel(box), reasons, boxUids: [box.uid] }
  })

  return [...apart, ...mixed].sort((a, b) => a.label.localeCompare(b.label))
}
