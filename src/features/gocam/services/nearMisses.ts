import type { Activity, GraphModel } from '../models/cam'
import { ActivityType } from '../models/cam'
import type { JoinRule } from '../models/joinOptions'
import { JOIN_OPTIONS, MATCH_RULES } from '../models/joinOptions'
import { getChemicalNearMisses } from './chemicalLinks'
import { getModelIds } from './copies'
import { getApartReasons } from './joinChecks'
import type { JoinedActivity, JoinedGraph } from './joinServices'
import { canShareBox, getSpeciesKey } from './joinServices'
import type { UnitField } from './unitFields'
import { getFieldKey, getTermKey, getTermLabel, getUnitFields, UNIT_FIELDS } from './unitFields'

/** Two boxes with the same enabler and function that the join rule keeps apart, or two molecules that
 * may be a chemical link. */
export interface NearMiss {
  uid: string
  boxUids: [string, string]
  /** What differs. */
  reasons: string[]
}

const getBaseKey = (unit: Activity, models: GraphModel[]) =>
  unit.enabledBy?.id && unit.rootNode.id
    ? [getTermKey(unit.enabledBy), getTermKey(unit.rootNode), getSpeciesKey(unit, models)].join('|')
    : null

/** Why these two boxes are apart, or null when they are not nearly the same. */
export function getNearMiss(
  a: JoinedActivity,
  b: JoinedActivity,
  rule: JoinRule,
  models: GraphModel[]
): NearMiss | null {
  const keys = a.activities.map(unit => getBaseKey(unit, models))
  const isAlike = b.activities.some(unit => {
    const key = getBaseKey(unit, models)
    return key !== null && keys.includes(key)
  })
  const modelIds = getModelIds([...a.activities, ...b.activities])
  if (!isAlike || modelIds.length < 2 || !canShareBox(a, b, rule)) return null
  return {
    uid: `near-miss ${a.uid} ${b.uid}`,
    boxUids: [a.uid, b.uid],
    reasons: getApartReasons([a, b], rule, models),
  }
}

/** The near-misses to draw: each box with the one before it that it is most like, and chemicals. */
export function getNearMisses(
  graph: JoinedGraph,
  rule: JoinRule,
  models: GraphModel[]
): NearMiss[] {
  const units = graph.activities.filter(({ type }) => type === ActivityType.ACTIVITY)
  const nearMisses = units.flatMap((box, index) => {
    const candidates = units
      .slice(0, index)
      .flatMap(other => getNearMiss(other, box, rule, models) ?? [])
      .sort((a, b) => a.reasons.length - b.reasons.length)
    return candidates.slice(0, 1)
  })
  return [...nearMisses, ...getChemicalNearMisses(graph, models, rule)]
}

export interface FieldDifference {
  field: UnitField
  /** The terms of each box. */
  terms: [string[], string[]]
  /** The join rule looks at this field, so it keeps the boxes apart. */
  keepsApart: boolean
}

/** The fields in which two boxes differ. */
export function getDifferences(
  a: JoinedActivity,
  b: JoinedActivity,
  { match, options }: JoinRule
): FieldDifference[] {
  const required: UnitField[] = [
    ...MATCH_RULES[match].fields,
    ...options.flatMap(option => JOIN_OPTIONS[option].field ?? []),
  ]
  const getKey = ({ activities }: JoinedActivity, field: UnitField) =>
    [...new Set(activities.map(unit => getFieldKey(unit, field)))].sort().join('|')
  const getTerms = ({ activities }: JoinedActivity, field: UnitField) => [
    ...new Set(
      activities.flatMap(unit => getUnitFields(unit)[field].map(({ node }) => getTermLabel(node)))
    ),
  ]
  return (Object.keys(UNIT_FIELDS) as UnitField[])
    .filter(field => getKey(a, field) !== getKey(b, field))
    .map(field => ({
      field,
      terms: [getTerms(a, field), getTerms(b, field)],
      keepsApart: required.includes(field),
    }))
}
