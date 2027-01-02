import { Relations } from '@/@noctua.core/models/relations'
import { EXTRACELLULAR_IDS } from '../data/extracellularTerms'
import type { Activity, Edge, GraphModel, Term } from '../models/cam'
import { ActivityType } from '../models/cam'
import type { JoinOption, JoinRule, MatchField, MatchRule } from '../models/joinOptions'
import { JOIN_OPTIONS, MATCH_FIELDS, MATCH_RULES } from '../models/joinOptions'
import { getModelIds } from './copies'
import { getFieldKey, getTermKey, getTermLabel, getUnitFields } from './unitFields'

/** A box on the canvas: one unit or molecule, or several that match. */
export interface JoinedActivity {
  /** The uid of the first activity. */
  uid: string
  type: ActivityType
  /** More than one of a model when it has copies of the unit. */
  activities: Activity[]
}

/** An arrow on the canvas: the same relation between the same two boxes, in one model or more. */
export interface JoinedEdge {
  uid: string
  /** The relation. */
  id: string
  label: string
  sourceId: string
  targetId: string
  edges: Edge[]
}

export interface JoinedGraph {
  activities: JoinedActivity[]
  edges: JoinedEdge[]
}

/** Equal for units that can join as far as this field goes. Empty when a needed term is missing. */
export const getMatchKey = (activity: Activity, field: MatchField, match: MatchRule) => {
  const { rootNode } = activity
  if (!MATCH_RULES[match].fields.includes(field)) {
    // A protein that does something never joins one that does "NOT", whatever the rule.
    return field === 'function' && rootNode.isComplement ? 'NOT' : 'any'
  }
  if (field === 'function') return rootNode.id ? getTermKey(rootNode) : ''
  return getUnitFields(activity)
    .process.filter(({ node }) => node.id)
    .map(({ node, edge }) => `${edge?.id} ${getTermKey(node)}`)
    .sort()
    .join()
}

/**
 * Genes have an ID per species, but all species share the GO term of a complex, and the few general
 * terms for a protein.
 */
export const isForAllSpecies = ({ id }: Term) => /^(GO|CHEBI|PR):/.test(id)

export const getSpeciesIds = (modelId: string, models: GraphModel[]) =>
  models.find(({ id }) => id === modelId)?.speciesIds ?? []

/**
 * The species of a unit whose enabler doesn't tell. A model of a host and a microbe has two, so what
 * counts is the one that all models have, if any.
 */
export const getSpeciesKey = ({ enabledBy, modelId }: Activity, models: GraphModel[]) => {
  if (!enabledBy || !isForAllSpecies(enabledBy)) return ''
  const ids = getSpeciesIds(modelId, models)
  return ids.find(id => models.every(({ speciesIds }) => speciesIds.includes(id))) ?? ids.join()
}

/** The species that two models have in common. Empty when both give none, and null when they differ. */
export const getSharedSpecies = (a: string, b: string, models: GraphModel[]) => {
  const [ids, otherIds] = [a, b].map(modelId => getSpeciesIds(modelId, models))
  const shared = ids.filter(id => otherIds.includes(id))
  return shared.length > 0 || ids.length + otherIds.length === 0 ? shared.join() : null
}

/** The units it has a relation to, each by that relation, its enabler and its function. */
const getDownstreamKey = ({ connections, modelId }: Activity, models: GraphModel[]) => {
  const activities = models.find(({ id }) => id === modelId)?.activities ?? []
  const keys = connections.flatMap(({ id, targetId }) => {
    const target = activities.find(({ uid }) => uid === targetId)
    if (!target?.enabledBy) return []
    return `${id} ${getTermKey(target.enabledBy)} ${getTermKey(target.rootNode)}`
  })
  return [...new Set(keys)].sort().join()
}

/** Equal for units that can join as far as this option goes. */
export const getOptionKey = (activity: Activity, option: JoinOption, models: GraphModel[]) => {
  const { field } = JOIN_OPTIONS[option]
  if (field) return getFieldKey(activity, field)
  return option === 'downstream' ? getDownstreamKey(activity, models) : ''
}

/** What has to be equal for two units to join, or null when something is missing. */
const getUnitKey = (
  activity: Activity,
  { match, options, exceptions }: JoinRule,
  models: GraphModel[]
): string | null => {
  const base = [
    activity.enabledBy?.id && getTermKey(activity.enabledBy),
    ...MATCH_FIELDS.map(field => getMatchKey(activity, field, match)),
  ]
  if (!base.every(Boolean)) return null
  return [
    ...base,
    getSpeciesKey(activity, models),
    exceptions?.split.includes(activity.uid) ? activity.modelId : '',
    ...options.map(option => getOptionKey(activity, option, models)),
  ].join('|')
}

const createBox = (activity: Activity): JoinedActivity => ({
  uid: activity.uid,
  type: activity.type,
  activities: [activity],
})

/** Two functions of one protein in one model are different steps, also when joining on process. */
const areSteps = (a: Activity, b: Activity) =>
  a.modelId === b.modelId && getTermKey(a.rootNode) !== getTermKey(b.rootNode)

const haveSteps = (a: JoinedActivity, b: JoinedActivity) =>
  a.activities.some(unit => b.activities.some(other => areSteps(unit, other)))

/** Whether two boxes can be joined by hand. */
export const canShareBox = (a: JoinedActivity, b: JoinedActivity, { isPerCell }: JoinRule) => {
  const cellTypes = [a, b].map(({ activities }) => getFieldKey(activities[0], 'cellType'))
  return !haveSteps(a, b) && !(isPerCell && cellTypes[0] !== cellTypes[1])
}

/** Join boxes with equal keys, unless a model has them as different steps. Null joins nothing. */
const joinByKey = (boxes: JoinedActivity[], getKey: (activity: Activity) => string | null) => {
  const joined: JoinedActivity[] = []
  const joinedByKey = new Map<string, JoinedActivity[]>()
  for (const box of boxes) {
    const key = getKey(box.activities[0])
    const candidates = (key && joinedByKey.get(key)) || []
    const match = candidates.find(candidate => !haveSteps(candidate, box))
    if (match) {
      match.activities.push(...box.activities)
      continue
    }
    joined.push(box)
    if (key) joinedByKey.set(key, [...candidates, box])
  }
  return joined
}

/** Join the boxes that the curator treats as the same. */
const joinByHand = (boxes: JoinedActivity[], rule: JoinRule) =>
  (rule.exceptions?.joined ?? []).reduce((current, uids) => {
    const [first, ...others] = current.filter(({ activities }) =>
      activities.some(({ uid }) => uids.includes(uid))
    )
    const added = others.filter(other => {
      if (!canShareBox(first, other, rule)) return false
      first.activities.push(...other.activities)
      return true
    })
    return current.filter(box => !added.includes(box))
  }, boxes)

export const isOutsideCell = ({ nodes }: Activity) =>
  nodes.some(({ id }) => EXTRACELLULAR_IDS.has(id))

/** One graph from several models, with units that match drawn as one box. */
export function joinModels(models: GraphModel[], rule: JoinRule): JoinedGraph {
  const all = models.flatMap(model => model.activities)
  const connections = all.flatMap(activity => activity.connections)

  // Units with the same function and process find each other first. When joining on process, a model
  // can have two functions that match, and this pairs each with the right one.
  const alike = joinByKey(
    all.filter(({ type }) => type === ActivityType.ACTIVITY).map(createBox),
    unit => getUnitKey(unit, { ...rule, match: 'both' }, models)
  )
  const units = joinByHand(
    joinByKey(alike, unit => getUnitKey(unit, rule, models)),
    rule
  )
  const boxUids = new Map(
    units.flatMap(box => box.activities.map(({ uid }): [string, string] => [uid, box.uid]))
  )

  // Molecules come second, because joining them depends on the boxes they are connected to.
  const arrowsByMolecule = new Map<string, string[]>()
  const addArrow = (moleculeUid: string, arrow: string) => {
    arrowsByMolecule.set(moleculeUid, [...(arrowsByMolecule.get(moleculeUid) ?? []), arrow])
  }
  for (const { id, sourceId, targetId } of connections) {
    addArrow(sourceId, `${id} to ${boxUids.get(targetId)}`)
    addArrow(targetId, `${id} from ${boxUids.get(sourceId)}`)
  }
  const molecules = joinByKey(
    all.filter(({ type }) => type === ActivityType.MOLECULE).map(createBox),
    molecule => {
      const locations = molecule.nodes.slice(1).map(getTermKey).sort()
      const arrows = arrowsByMolecule.get(molecule.uid) ?? []
      if (!rule.options.includes('molecules') || locations.length === 0) return null
      if (arrows.length === 0) return null
      return [getTermKey(molecule.rootNode), ...locations, ...arrows.sort()].join('|')
    }
  )
  for (const box of molecules) for (const { uid } of box.activities) boxUids.set(uid, box.uid)

  const edges = new Map<string, JoinedEdge>()
  for (const edge of connections) {
    const sourceId = boxUids.get(edge.sourceId)!
    const targetId = boxUids.get(edge.targetId)!
    const uid = `${sourceId}|${edge.id}|${targetId}`
    const joined = edges.get(uid)
    if (joined) joined.edges.push(edge)
    else edges.set(uid, { uid, id: edge.id, label: edge.label, sourceId, targetId, edges: [edge] })
  }

  return { activities: [...units, ...molecules], edges: [...edges.values()] }
}

/** Only what comes from two or more models. */
export function getSharedGraph({ activities, edges }: JoinedGraph): JoinedGraph {
  const shared = activities.filter(box => getModelIds(box.activities).length > 1)
  const uids = new Set(shared.map(({ uid }) => uid))
  return {
    activities: shared,
    edges: edges.filter(({ sourceId, targetId }) => uids.has(sourceId) && uids.has(targetId)),
  }
}

/** How many boxes of units are shared. */
export const countShared = (graph: JoinedGraph) =>
  getSharedGraph(graph).activities.filter(({ type }) => type === ActivityType.ACTIVITY).length

/** The boxes these units or boxes are drawn as. A box keeps being found when its units change. */
export const findBoxes = ({ activities }: JoinedGraph, uids: string[]) =>
  activities.filter(box => box.activities.some(({ uid }) => uids.includes(uid)))

/** The arrow a relation of one model is drawn as. */
export const findArrow = ({ edges }: JoinedGraph, uids: string[]) =>
  edges.find(arrow => arrow.edges.some(({ uid }) => uids.includes(uid)))

/** The name of a box: the enabler of a unit, or the chemical of a molecule. */
export const getBoxLabel = ({ activities: [{ enabledBy, rootNode }] }: JoinedActivity) =>
  getTermLabel(enabledBy ?? rootNode)

/** A line of a box. The function itself has no relation. */
export interface BoxRow {
  relation: string
  term: string
  /** How far it is below the unit: a part of a part is at 1. */
  depth: number
}

/** The terms of all the activities in a box, each once, in tree order. */
export function getBoxRows({ activities }: JoinedActivity): BoxRow[] {
  const edges = activities.flatMap(activity => activity.edges)
  const visited = new Set<string>()

  /** Rows below these nodes, which are the same term in different models. */
  const rowsBelow = (uids: string[], depth: number): BoxRow[] => {
    const groups = new Map<string, { row: BoxRow; uids: string[] }>()
    for (const edge of edges) {
      const { target } = edge
      if (edge.id === Relations.ENABLED_BY) continue
      if (!uids.includes(edge.sourceId) || visited.has(edge.uid)) continue
      visited.add(edge.uid)
      const key = `${edge.id} ${getTermKey(target)}`
      const group = groups.get(key)
      if (group) group.uids.push(target.uid)
      else {
        const row = { relation: edge.label, term: getTermLabel(target), depth }
        groups.set(key, { row, uids: [target.uid] })
      }
    }
    return [...groups.values()].flatMap(({ row, uids }) => [row, ...rowsBelow(uids, depth + 1)])
  }

  const functions = new Set(activities.map(({ rootNode }) => getTermLabel(rootNode)))

  // Parts of the gene product or complex come above the function, as in the Visual Pathway Editor.
  return [
    ...rowsBelow(
      activities.flatMap(activity => activity.enabledBy?.uid ?? []),
      0
    ),
    ...[...functions].map(term => ({ relation: '', term, depth: 0 })),
    ...rowsBelow(
      activities.map(activity => activity.uid),
      0
    ),
  ]
}
