export enum ActivityType {
  ACTIVITY = 'activity',
  MOLECULE = 'molecule',
}

export enum RootTypes {
  PROTEIN_CONTAINING_COMPLEX = 'GO:0032991',
  CELLULAR_COMPONENT = 'GO:0005575',
  BIOLOGICAL_PROCESS = 'GO:0008150',
  MOLECULAR_FUNCTION = 'GO:0003674',
  /** Gene products. ChEBI files them under CHEMICAL_ENTITY, so they carry both. */
  MOLECULAR_ENTITY = 'CHEBI:33695',
  CHEMICAL_ENTITY = 'CHEBI:24431',
  CELL_TYPE = 'CL:0000000',
  ANATOMICAL_ENTITY = 'UBERON:0001062',
}

// `modelId` is on every node, edge and activity because models are shown together and an
// edit has to go back to the one it came from.

export interface GraphNode {
  /** Minerva's ID for this individual, which is unique across models. */
  uid: string
  modelId: string
  /** The term, e.g. GO:0003674. */
  id: string
  label: string
  rootTypes: string[]
  /** A "NOT" annotation. */
  isComplement: boolean
}

export interface Edge {
  /** Minerva gives edges no ID; this is subject, relation and object, so it survives a reload. */
  uid: string
  modelId: string
  /** The relation, e.g. RO:0002333. */
  id: string
  label: string
  sourceId: string
  targetId: string
}

export interface Activity {
  /** The uid of the root node. */
  uid: string
  modelId: string
  type: ActivityType
  /** The molecular function, or the chemical for a molecule. */
  rootNode: GraphNode
  enabledBy: GraphNode | null
  nodes: GraphNode[]
  edges: Edge[]
}

export interface GraphModel {
  id: string
  title?: string
  state?: string
  activities: Activity[]
  /** Edges between two activities, or an activity and a molecule. */
  activityConnections: Edge[]
}
