import { Relations } from '@/@noctua.core/models/relations'
import type { Activity, Edge, GraphModel, GraphNode } from '../models/cam'
import { ActivityType, RootTypes } from '../models/cam'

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

const termKey = (node: GraphNode) => (node.isComplement ? `NOT ${node.id}` : node.id)

/** What has to be equal for two units to join, or null when something is missing. */
const getJoinKey = ({ type, rootNode, enabledBy, nodes, edges }: Activity): string | null => {
  if (type !== ActivityType.ACTIVITY || !enabledBy?.id || !rootNode.id) return null
  const processes = edges.flatMap(edge => {
    if (edge.sourceId !== rootNode.uid) return []
    const process = nodes.find(node => node.uid === edge.targetId)
    return process?.id && process.rootTypes.includes(RootTypes.BIOLOGICAL_PROCESS)
      ? `${edge.id} ${termKey(process)}`
      : []
  })
  if (processes.length === 0) return null
  return [termKey(enabledBy), termKey(rootNode), ...processes.sort()].join('|')
}

/** One graph from several models, with units that match drawn as one box. */
export function joinModels(models: GraphModel[]): JoinedGraph {
  const activities: JoinedActivity[] = []
  const boxesByKey = new Map<string, JoinedActivity[]>()
  const boxUidByActivity = new Map<string, string>()

  for (const activity of models.flatMap(model => model.activities)) {
    const key = getJoinKey(activity)
    const candidates = (key && boxesByKey.get(key)) || []
    let box = candidates.find(({ activities }) =>
      activities.every(({ modelId }) => modelId !== activity.modelId)
    )
    if (box) {
      box.activities.push(activity)
    } else {
      box = { uid: activity.uid, type: activity.type, activities: [activity] }
      activities.push(box)
      if (key) boxesByKey.set(key, [...candidates, box])
    }
    boxUidByActivity.set(activity.uid, box.uid)
  }

  const edges = new Map<string, JoinedEdge>()
  for (const edge of models.flatMap(model => model.activityConnections)) {
    const sourceId = boxUidByActivity.get(edge.sourceId)
    const targetId = boxUidByActivity.get(edge.targetId)
    if (!sourceId || !targetId) continue
    const uid = `${sourceId}|${edge.id}|${targetId}`
    const joined = edges.get(uid)
    if (joined) joined.edges.push(edge)
    else edges.set(uid, { uid, id: edge.id, label: edge.label, sourceId, targetId, edges: [edge] })
  }

  return { activities, edges: [...edges.values()] }
}

/** A line of a box. The function itself has no relation. */
export interface BoxRow {
  relation: string
  term: string
}

export const getTermLabel = (node: GraphNode) =>
  node.isComplement ? `NOT ${node.label}` : node.label

/** The terms of all the activities in a box, each once, in tree order. */
export function getBoxRows({ activities }: JoinedActivity): BoxRow[] {
  const nodeById = new Map(activities.flatMap(a => a.nodes).map(node => [node.uid, node]))
  const edges = activities.flatMap(activity => activity.edges)
  const visited = new Set<string>()

  /** Rows below these nodes, which are the same term in different models. */
  const rowsBelow = (uids: string[], depth: number): BoxRow[] => {
    const groups = new Map<string, { row: BoxRow; uids: string[] }>()
    for (const edge of edges) {
      const target = nodeById.get(edge.targetId)
      if (!target || edge.id === Relations.ENABLED_BY) continue
      if (!uids.includes(edge.sourceId) || visited.has(edge.uid)) continue
      visited.add(edge.uid)
      const key = `${edge.id} ${termKey(target)}`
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
