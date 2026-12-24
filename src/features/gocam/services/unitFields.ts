import { Relations } from '@/@noctua.core/models/relations'
import type { Activity, Edge, GraphNode, Term } from '../models/cam'
import { RootTypes } from '../models/cam'

export type UnitField =
  | 'enabler'
  | 'components'
  | 'function'
  | 'process'
  | 'during'
  | 'location'
  | 'cellType'
  | 'anatomy'
  | 'inputs'
  | 'outputs'
  | 'other'

/** In the order they are shown. */
export const UNIT_FIELDS: Record<UnitField, string> = {
  enabler: 'Enabled by',
  components: 'Complex components',
  function: 'Function',
  process: 'Process',
  during: 'Happens during',
  location: 'Location',
  cellType: 'Cell type',
  anatomy: 'Anatomy',
  inputs: 'Inputs',
  outputs: 'Outputs',
  other: 'Other terms',
}

/** A term of a unit, with the edge that states it, which is where its evidence is. */
export interface FieldValue {
  node: GraphNode
  /** Null for a function that nothing enables, and for the chemical of a molecule. */
  edge: Edge | null
}

const COMPONENT_RELATIONS: string[] = [
  Relations.HAS_ACTIVE_COMPONENT,
  Relations.HAS_ACCESSORY_COMPONENT,
  Relations.HAS_PART,
]

// Minerva gives cell types no root type of their own, only the one of anatomy.
export const isCellType = (node: Term) => node.id.startsWith('CL:')

export const isAnatomy = (node: Term) => node.id.startsWith('UBERON:')

export const isProcess = (node: Term) => node.rootTypes.includes(RootTypes.BIOLOGICAL_PROCESS)

/** A cellular component that is a place. Complexes are cellular components in GO too. */
export const isLocation = (node: Term) =>
  node.rootTypes.includes(RootTypes.CELLULAR_COMPONENT) &&
  !node.rootTypes.includes(RootTypes.PROTEIN_CONTAINING_COMPLEX)

const getEdgeField = (edge: Edge, { uid, enabledBy }: Activity): UnitField => {
  if (edge.sourceId === uid) {
    if (edge.id === Relations.ENABLED_BY) return 'enabler'
    if (edge.id === Relations.HAS_INPUT) return 'inputs'
    if (edge.id === Relations.HAS_OUTPUT) return 'outputs'
    // Before processes, because a phase is one in GO.
    if (edge.id === Relations.HAPPENS_DURING) return 'during'
    if (isProcess(edge.target)) return 'process'
    if (isLocation(edge.target)) return 'location'
  }
  if (edge.sourceId === enabledBy?.uid && COMPONENT_RELATIONS.includes(edge.id)) return 'components'
  if (isCellType(edge.target)) return 'cellType'
  if (isAnatomy(edge.target)) return 'anatomy'
  return 'other'
}

/** All the terms of a unit or molecule, by field. Relations to other units are not terms. */
export function getUnitFields(activity: Activity): Record<UnitField, FieldValue[]> {
  const enabledByEdge = activity.edges.find(
    edge => edge.sourceId === activity.uid && edge.id === Relations.ENABLED_BY
  )
  const fields: Record<UnitField, FieldValue[]> = {
    enabler: [],
    components: [],
    // Noctua keeps the evidence for the function on the "enabled by" edge.
    function: [{ node: activity.rootNode, edge: enabledByEdge ?? null }],
    process: [],
    during: [],
    location: [],
    cellType: [],
    anatomy: [],
    inputs: [],
    outputs: [],
    other: [],
  }
  for (const edge of activity.edges) {
    fields[getEdgeField(edge, activity)].push({ node: edge.target, edge })
  }
  for (const edge of activity.connections) {
    if (edge.id === Relations.HAS_INPUT) fields.inputs.push({ node: edge.target, edge })
    if (edge.id === Relations.HAS_OUTPUT) fields.outputs.push({ node: edge.target, edge })
  }
  return fields
}

/** Equal for equal terms. */
export const getTermKey = (node: GraphNode) => (node.isComplement ? `NOT ${node.id}` : node.id)

export const getTermLabel = (node: GraphNode) =>
  node.isComplement ? `NOT ${node.label}` : node.label

/** Equal for two units with the same terms in this field, in any order. Empty when there are none. */
export const getFieldKey = (activity: Activity, field: UnitField) =>
  getUnitFields(activity)
    [field].map(({ node }) => getTermKey(node))
    .sort()
    .join()

/** "Rod cell", or "ON-bipolar cell, part of cone retinal bipolar cell". Empty when not given. */
export const getCellTypeLabel = (activity: Activity) =>
  getUnitFields(activity)
    .cellType.map(({ node }) => getTermLabel(node))
    .join(', part of ')
