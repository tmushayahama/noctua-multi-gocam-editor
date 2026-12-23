import { Relations } from '@/@noctua.core/models/relations'
import type { Entity, Term } from '@/features/gocam/models/cam'
import { RootTypes } from '@/features/gocam/models/cam'
import { isAnatomy, isCellType, isLocation, isProcess } from '@/features/gocam/services/unitFields'

export type SlotId =
  | 'function'
  | 'chemical'
  | 'enabler'
  | 'activeComponent'
  | 'accessoryComponent'
  | 'input'
  | 'process'
  | 'parentProcess'
  | 'location'
  | 'parentLocation'
  | 'chemicalLocation'
  | 'cellType'
  | 'anatomy'
  | 'phase'
  | 'other'

/** A place for a term in a unit. */
interface Slot {
  label: string
  /** To what it is attached to. Null for the root of a unit. */
  relation: Entity | null
  /** The search offers terms below any of these. Empty means the term can't be changed. */
  rootTypeIds: string[]
  excludedRootTypeIds?: string[]
  accepts: (term: Term) => boolean
  /** What can be attached to it. */
  children: SlotId[]
  /** There can be more than one. */
  isRepeatable?: boolean
}

const PART_OF = { id: Relations.PART_OF, label: 'part of' }

export const isComplex = ({ rootTypes }: Term) =>
  rootTypes.includes(RootTypes.PROTEIN_CONTAINING_COMPLEX)
const isGeneProduct = ({ rootTypes }: Term) => rootTypes.includes(RootTypes.MOLECULAR_ENTITY)

// Follows the insert menu of the Visual Pathway Editor.
export const SLOTS: Record<SlotId, Slot> = {
  function: {
    label: 'Function',
    relation: null,
    rootTypeIds: [RootTypes.MOLECULAR_FUNCTION],
    accepts: () => false,
    children: ['process', 'location', 'input', 'phase', 'enabler'],
  },
  chemical: {
    label: 'Chemical',
    relation: null,
    rootTypeIds: [RootTypes.CHEMICAL_ENTITY],
    // ChEBI files gene products under chemicals.
    excludedRootTypeIds: [RootTypes.MOLECULAR_ENTITY],
    accepts: () => false,
    children: ['chemicalLocation'],
  },
  enabler: {
    label: 'Enabled by',
    relation: { id: Relations.ENABLED_BY, label: 'enabled by' },
    rootTypeIds: [RootTypes.MOLECULAR_ENTITY, RootTypes.PROTEIN_CONTAINING_COMPLEX],
    accepts: () => true,
    children: ['activeComponent', 'accessoryComponent'],
  },
  activeComponent: {
    label: 'Active component',
    relation: { id: Relations.HAS_ACTIVE_COMPONENT, label: 'has active component' },
    rootTypeIds: [RootTypes.MOLECULAR_ENTITY],
    accepts: isGeneProduct,
    children: [],
    isRepeatable: true,
  },
  accessoryComponent: {
    label: 'Accessory component',
    relation: { id: Relations.HAS_ACCESSORY_COMPONENT, label: 'has accessory component' },
    rootTypeIds: [RootTypes.MOLECULAR_ENTITY],
    accepts: isGeneProduct,
    children: [],
    isRepeatable: true,
  },
  input: {
    label: 'Input',
    relation: { id: Relations.HAS_INPUT, label: 'has input' },
    rootTypeIds: [RootTypes.MOLECULAR_ENTITY, RootTypes.PROTEIN_CONTAINING_COMPLEX],
    accepts: term => isGeneProduct(term) || isComplex(term),
    children: [],
    isRepeatable: true,
  },
  process: {
    label: 'Process',
    relation: PART_OF,
    rootTypeIds: [RootTypes.BIOLOGICAL_PROCESS],
    accepts: isProcess,
    children: ['parentProcess'],
  },
  parentProcess: {
    label: 'Parent process',
    relation: PART_OF,
    rootTypeIds: [RootTypes.BIOLOGICAL_PROCESS],
    accepts: isProcess,
    children: ['parentProcess'],
  },
  location: {
    label: 'Location',
    relation: { id: Relations.OCCURS_IN, label: 'occurs in' },
    rootTypeIds: [RootTypes.CELLULAR_COMPONENT],
    excludedRootTypeIds: [RootTypes.PROTEIN_CONTAINING_COMPLEX],
    accepts: isLocation,
    children: ['cellType', 'anatomy', 'parentLocation'],
  },
  parentLocation: {
    label: 'Parent location',
    relation: PART_OF,
    rootTypeIds: [RootTypes.CELLULAR_COMPONENT],
    excludedRootTypeIds: [RootTypes.PROTEIN_CONTAINING_COMPLEX],
    accepts: isLocation,
    children: ['cellType', 'anatomy', 'parentLocation'],
  },
  chemicalLocation: {
    label: 'Location',
    relation: { id: Relations.LOCATED_IN, label: 'located in' },
    rootTypeIds: [RootTypes.CELLULAR_COMPONENT],
    excludedRootTypeIds: [RootTypes.PROTEIN_CONTAINING_COMPLEX],
    accepts: isLocation,
    children: ['cellType', 'anatomy', 'parentLocation'],
  },
  cellType: {
    label: 'Cell type',
    relation: PART_OF,
    rootTypeIds: ['CL:0000000'],
    accepts: isCellType,
    children: ['cellType', 'anatomy'],
  },
  anatomy: {
    label: 'Anatomy',
    relation: PART_OF,
    rootTypeIds: [RootTypes.ANATOMICAL_ENTITY],
    excludedRootTypeIds: ['CL:0000000'],
    accepts: isAnatomy,
    children: ['anatomy'],
  },
  phase: {
    label: 'Phase',
    relation: { id: Relations.HAPPENS_DURING, label: 'happens during' },
    rootTypeIds: ['GO:0044848', 'UBERON:0000105', 'PO:0009012'],
    accepts: () => true,
    children: [],
  },
  // Anything a unit can hold that this app has no form for. It can be removed.
  other: { label: 'Other', relation: null, rootTypeIds: [], accepts: () => true, children: [] },
}
