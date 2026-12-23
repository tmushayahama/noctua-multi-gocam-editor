import { Relations } from '@/@noctua.core/models/relations'
import type { Activity, Edge, GraphModel } from '../models/cam'
import { ActivityType } from '../models/cam'
import type { JoinOption } from '../models/joinOptions'
import { JOIN_OPTIONS } from '../models/joinOptions'
import { getFieldKey, getTermKey, getTermLabel, getUnitFields } from './unitFields'

/** A box on the canvas: one unit or molecule, or matching units of different models. */
export interface JoinedActivity {
  /** The uid of the first activity. */
  uid: string
  type: ActivityType
  /** At most one per model. */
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

/** Equal for units with the same function, or the same processes. Empty when missing. */
export const getFunctionKey = ({ rootNode }: Activity) => (rootNode.id ? getTermKey(rootNode) : '')

export const getProcessKey = (activity: Activity) =>
  getUnitFields(activity)
    .process.filter(({ node }) => node.id)
    .map(({ node, edge }) => `${edge?.id} ${getTermKey(node)}`)
    .sort()
    .join()

/** What has to be equal for two units to join, or null when something is missing. */
const getUnitKey = (activity: Activity, options: JoinOption[]): string | null => {
  const base = [
    activity.enabledBy?.id && getTermKey(activity.enabledBy),
    getFunctionKey(activity),
    getProcessKey(activity),
  ]
  if (!base.every(Boolean)) return null
  const fields = options.flatMap(option => JOIN_OPTIONS[option].fields)
  return [...base, ...fields.map(field => getFieldKey(activity, field))].join('|')
}

/** Group activities with equal keys into boxes, never two of one model. Null joins nothing. */
const groupByKey = (activities: Activity[], getKey: (activity: Activity) => string | null) => {
  const boxes: JoinedActivity[] = []
  const boxesByKey = new Map<string, JoinedActivity[]>()
  for (const activity of activities) {
    const key = getKey(activity)
    const candidates = (key && boxesByKey.get(key)) || []
    const match = candidates.find(box =>
      box.activities.every(({ modelId }) => modelId !== activity.modelId)
    )
    if (match) {
      match.activities.push(activity)
      continue
    }
    const box = { uid: activity.uid, type: activity.type, activities: [activity] }
    boxes.push(box)
    if (key) boxesByKey.set(key, [...candidates, box])
  }
  return boxes
}

const EXTRACELLULAR_IDS = [
  'GO:0005576', // extracellular region
  'GO:0005615', // extracellular space
  'GO:0031012', // extracellular matrix
  'GO:0043083', // synaptic cleft
]

export const isOutsideCell = ({ nodes }: Activity) =>
  nodes.some(({ id }) => EXTRACELLULAR_IDS.includes(id))

/** One graph from several models, with units that match drawn as one box. */
export function joinModels(models: GraphModel[], options: JoinOption[] = []): JoinedGraph {
  const all = models.flatMap(model => model.activities)
  const connections = all.flatMap(activity => activity.connections)

  const units = groupByKey(
    all.filter(({ type }) => type === ActivityType.ACTIVITY),
    unit => getUnitKey(unit, options)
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
  const molecules = groupByKey(
    all.filter(({ type }) => type === ActivityType.MOLECULE),
    molecule => {
      const locations = molecule.nodes.slice(1).map(getTermKey)
      const arrows = arrowsByMolecule.get(molecule.uid) ?? []
      if (!options.includes('molecules') || locations.length === 0) return null
      if (isOutsideCell(molecule) || arrows.length === 0) return null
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
  const shared = activities.filter(box => box.activities.length > 1)
  const uids = new Set(shared.map(({ uid }) => uid))
  return {
    activities: shared,
    edges: edges.filter(({ sourceId, targetId }) => uids.has(sourceId) && uids.has(targetId)),
  }
}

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
        const row = { relation: '—'.repeat(depth) + edge.label, term: getTermLabel(target) }
        groups.set(key, { row, uids: [target.uid] })
      }
    }
    return [...groups.values()].flatMap(({ row, uids }) => [row, ...rowsBelow(uids, depth + 1)])
  }

  // Parts of the gene product or complex come above the function, as in the Visual Pathway Editor.
  return [
    ...rowsBelow(
      activities.flatMap(activity => activity.enabledBy?.uid ?? []),
      0
    ),
    { relation: '', term: getTermLabel(activities[0].rootNode) },
    ...rowsBelow(
      activities.map(activity => activity.uid),
      0
    ),
  ]
}
