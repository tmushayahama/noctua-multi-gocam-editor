import { Relations } from '@/@noctua.core/models/relations'
import type { Activity, Edge, GraphModel, GraphNode } from '../models/cam'
import { ActivityType, RootTypes } from '../models/cam'

interface MinervaClass {
  type?: string
  id?: string
  label?: string
  filler?: MinervaClass
}

interface MinervaAnnotation {
  key: string
  value: string
}

/** The parts of a Minerva model this app reads. */
export interface MinervaModel {
  id: string
  individuals?: { id: string; type?: MinervaClass[]; 'root-type'?: MinervaClass[] }[]
  facts?: { subject: string; property: string; 'property-label'?: string; object: string }[]
  annotations?: MinervaAnnotation[]
}

/** A small molecule, as opposed to a gene product, which ChEBI also counts as a chemical. */
const isChemical = (node: GraphNode) =>
  node.rootTypes.includes(RootTypes.CHEMICAL_ENTITY) &&
  !node.rootTypes.includes(RootTypes.MOLECULAR_ENTITY)

const isFunction = (node: GraphNode) => node.rootTypes.includes(RootTypes.MOLECULAR_FUNCTION)

/** The root node and everything it leads to, stopping at other functions and at chemicals. */
function collect(
  root: GraphNode,
  nodeById: Map<string, GraphNode>,
  edgesFrom: Map<string, Edge[]>
) {
  const nodes = [root]
  const edges: Edge[] = []
  const visited = new Set([root.uid])

  // `nodes` grows while this runs, so it also visits what each node leads to.
  for (const node of nodes) {
    for (const edge of edgesFrom.get(node.uid) ?? []) {
      const target = nodeById.get(edge.targetId)
      if (!target || isFunction(target) || isChemical(target)) continue
      edges.push(edge)
      if (visited.has(target.uid)) continue
      visited.add(target.uid)
      nodes.push(target)
    }
  }
  return { nodes, edges }
}

/** Turn Minerva's individuals and facts into activities, molecules and the edges between them. */
export function transformGraphData(data: MinervaModel): GraphModel {
  const modelId = data.id
  const nodeById = new Map<string, GraphNode>()
  for (const individual of data.individuals ?? []) {
    const type = individual.type?.[0]
    const isComplement = type?.type === 'complement'
    const term = isComplement ? type?.filler : type
    nodeById.set(individual.id, {
      uid: individual.id,
      modelId,
      id: term?.id ?? '',
      label: term?.label ?? term?.id ?? '',
      rootTypes: individual['root-type']?.flatMap(root => root.id ?? []) ?? [],
      isComplement,
    })
  }

  const edges: Edge[] = (data.facts ?? []).map(fact => ({
    uid: `${fact.subject}|${fact.property}|${fact.object}`,
    modelId,
    id: fact.property,
    label: fact['property-label'] ?? fact.property,
    sourceId: fact.subject,
    targetId: fact.object,
  }))
  const edgesFrom = new Map<string, Edge[]>()
  for (const edge of edges) {
    const list = edgesFrom.get(edge.sourceId)
    if (list) list.push(edge)
    else edgesFrom.set(edge.sourceId, [edge])
  }

  const activities: Activity[] = []
  for (const edge of edges) {
    if (edge.id !== Relations.ENABLED_BY) continue
    const rootNode = nodeById.get(edge.sourceId)
    const enabledBy = nodeById.get(edge.targetId)
    // A function with two enablers is still one activity.
    if (!rootNode || !enabledBy || activities.some(a => a.uid === rootNode.uid)) continue
    activities.push({
      uid: rootNode.uid,
      modelId,
      type: ActivityType.ACTIVITY,
      rootNode,
      enabledBy,
      ...collect(rootNode, nodeById, edgesFrom),
    })
  }
  for (const node of nodeById.values()) {
    if (!isChemical(node)) continue
    activities.push({
      uid: node.uid,
      modelId,
      type: ActivityType.MOLECULE,
      rootNode: node,
      enabledBy: null,
      ...collect(node, nodeById, edgesFrom),
    })
  }

  const activityUids = new Set(activities.map(activity => activity.uid))
  const annotation = (key: string) => data.annotations?.find(a => a.key === key)?.value
  return {
    id: modelId,
    title: annotation('title'),
    state: annotation('state'),
    activities,
    activityConnections: edges.filter(
      edge => activityUids.has(edge.sourceId) && activityUids.has(edge.targetId)
    ),
  }
}
