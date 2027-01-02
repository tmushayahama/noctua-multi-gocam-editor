import { Relations } from '@/@noctua.core/models/relations'
import type { Activity, Edge, Evidence, GraphModel, GraphNode } from '../models/cam'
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
  individuals?: {
    id: string
    type?: MinervaClass[]
    'root-type'?: MinervaClass[]
    annotations?: MinervaAnnotation[]
  }[]
  facts?: {
    subject: string
    property: string
    'property-label'?: string
    object: string
    annotations?: MinervaAnnotation[]
  }[]
  annotations?: MinervaAnnotation[]
}

/** A small molecule, as opposed to a gene product, which ChEBI also counts as a chemical. */
const isChemical = (node: GraphNode) =>
  node.rootTypes.includes(RootTypes.CHEMICAL_ENTITY) &&
  !node.rootTypes.includes(RootTypes.MOLECULAR_ENTITY)

const isFunction = (node: GraphNode) => node.rootTypes.includes(RootTypes.MOLECULAR_FUNCTION)

/** The root node and everything it leads to, stopping at other functions and at chemicals. */
function collect(root: GraphNode, edgesFrom: Map<string, Edge[]>) {
  const nodes = [root]
  const edges: Edge[] = []
  const visited = new Set([root.uid])

  // `nodes` grows while this runs, so it also visits what each node leads to.
  for (const node of nodes) {
    for (const edge of edgesFrom.get(node.uid) ?? []) {
      const { target } = edge
      if (isFunction(target) || isChemical(target)) continue
      edges.push(edge)
      if (visited.has(target.uid)) continue
      visited.add(target.uid)
      nodes.push(target)
    }
  }
  return { nodes, edges }
}

const IN_TAXON = 'https://w3id.org/biolink/vocab/in_taxon'

const getAnnotations = (annotations: MinervaAnnotation[] | undefined, key: string) =>
  annotations?.filter(annotation => annotation.key === key).map(({ value }) => value) ?? []

/** Turn Minerva's individuals and facts into activities, molecules and the edges between them. */
export function transformGraphData(data: MinervaModel): GraphModel {
  const modelId = data.id
  const nodeById = new Map<string, GraphNode>()
  const evidenceById = new Map<string, Evidence>()
  for (const { id: uid, type: types, 'root-type': roots, annotations } of data.individuals ?? []) {
    const type = types?.[0]
    const isComplement = type?.type === 'complement'
    const term = isComplement ? type?.filler : type
    const id = term?.id ?? ''
    const label = term?.label ?? id
    if (roots?.some(root => root.id === RootTypes.EVIDENCE)) {
      const reference = getAnnotations(annotations, 'source').join(', ')
      const withFrom = getAnnotations(annotations, 'with').join(', ')
      evidenceById.set(uid, { uid, id, label, reference, with: withFrom })
    } else {
      const rootTypes = roots?.flatMap(root => root.id ?? []) ?? []
      nodeById.set(uid, { uid, modelId, id, label, rootTypes, isComplement })
    }
  }

  const edges: Edge[] = (data.facts ?? []).flatMap(fact => {
    const target = nodeById.get(fact.object)
    if (!target || !nodeById.has(fact.subject)) return []
    return {
      uid: `${fact.subject}|${fact.property}|${fact.object}`,
      modelId,
      id: fact.property,
      label: fact['property-label'] ?? fact.property,
      sourceId: fact.subject,
      targetId: fact.object,
      target,
      evidence: getAnnotations(fact.annotations, 'evidence').flatMap(
        uid => evidenceById.get(uid) ?? []
      ),
    }
  })
  const edgesFrom = new Map<string, Edge[]>()
  for (const edge of edges) {
    const list = edgesFrom.get(edge.sourceId)
    if (list) list.push(edge)
    else edgesFrom.set(edge.sourceId, [edge])
  }

  // Every function with an enabler, and every chemical.
  const roots = new Map<string, GraphNode | null>()
  for (const { id, sourceId, target } of edges) {
    // A function with two enablers is still one activity.
    if (id === Relations.ENABLED_BY && !roots.has(sourceId)) roots.set(sourceId, target)
  }
  for (const node of nodeById.values()) if (isChemical(node)) roots.set(node.uid, null)

  const activities = [...roots].map(([uid, enabledBy]): Activity => {
    const rootNode = nodeById.get(uid)!
    return {
      uid,
      modelId,
      type: enabledBy ? ActivityType.ACTIVITY : ActivityType.MOLECULE,
      rootNode,
      enabledBy,
      ...collect(rootNode, edgesFrom),
      connections: (edgesFrom.get(uid) ?? []).filter(edge => roots.has(edge.targetId)),
    }
  })

  return {
    id: modelId,
    title: getAnnotations(data.annotations, 'title')[0],
    state: getAnnotations(data.annotations, 'state')[0],
    groupIds: getAnnotations(data.annotations, 'providedBy'),
    speciesIds: getAnnotations(data.annotations, IN_TAXON).sort(),
    activities,
    edges,
  }
}
