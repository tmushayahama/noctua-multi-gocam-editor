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
  EVIDENCE = 'ECO:0000000',
  ANATOMICAL_ENTITY = 'UBERON:0001062',
  LIFE_CYCLE_STAGE = 'UBERON:0000105',
}

/** A term or a relation. */
export interface Entity {
  id: string
  label: string
}

export interface Term extends Entity {
  /** The broad kinds it belongs to, which say what it can be used for. */
  rootTypes: string[]
}

// `modelId` is on every node, edge and activity because models are shown together and an
// edit has to go back to the one it came from.

/** A term as used in a model. `id` is the term, e.g. GO:0003674. */
export interface GraphNode extends Term {
  /** Minerva's ID for this individual, which is unique across models. */
  uid: string
  modelId: string
  /** A "NOT" annotation. */
  isComplement: boolean
}

export interface Evidence {
  uid: string
  /** The evidence type, e.g. ECO:0000314. */
  id: string
  label: string
  /** E.g. PMID:12815043. */
  reference: string
  /** The "with/from" value, often empty. */
  with: string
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
  target: GraphNode
  evidence: Evidence[]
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
  /** Edges inside the activity. */
  edges: Edge[]
  /** Edges from the root node to other activities and molecules. */
  connections: Edge[]
}

export interface GraphModel {
  id: string
  title?: string
  state?: string
  /** The groups that work on the model, by the address that identifies them. */
  groupIds: string[]
  /** Nearly always one, e.g. NCBITaxon:9606. Noctua works it out from the genes. */
  speciesIds: string[]
  activities: Activity[]
  /** Every relation, also of what is in no unit or molecule, such as a function without an enabler. */
  edges: Edge[]
}
