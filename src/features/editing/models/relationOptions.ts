import { Relations } from '@/@noctua.core/models/relations'
import { ActivityType } from '@/features/gocam/models/cam'

/** A relation between two units or molecules, and the answers that lead to it. */
export interface RelationOption {
  id: string
  /** As it reads on the arrow. */
  label: string
  kind: string
  effect?: 'Positive' | 'Negative'
  directness?: 'Direct' | 'Indirect'
  /** The model states it from the unit to the molecule, but it reads the other way around. */
  isReversed?: boolean
}

// These follow the relation form of the Visual Pathway Editor.
const UNIT_TO_UNIT: RelationOption[] = [
  {
    id: Relations.DIRECTLY_POSITIVELY_REGULATES,
    label: 'directly positively regulates',
    kind: 'Regulation',
    effect: 'Positive',
    directness: 'Direct',
  },
  {
    id: Relations.INDIRECTLY_POSITIVELY_REGULATES,
    label: 'indirectly positively regulates',
    kind: 'Regulation',
    effect: 'Positive',
    directness: 'Indirect',
  },
  {
    id: Relations.DIRECTLY_NEGATIVELY_REGULATES,
    label: 'directly negatively regulates',
    kind: 'Regulation',
    effect: 'Negative',
    directness: 'Direct',
  },
  {
    id: Relations.INDIRECTLY_NEGATIVELY_REGULATES,
    label: 'indirectly negatively regulates',
    kind: 'Regulation',
    effect: 'Negative',
    directness: 'Indirect',
  },
  {
    id: Relations.IMMEDIATELY_CONSTITUTIVELY_UPSTREAM_OF,
    label: 'constitutively upstream of',
    kind: 'Constitutively upstream',
  },
  {
    id: Relations.PROVIDES_INPUT_FOR,
    label: 'provides input for',
    kind: 'Provides input for',
  },
  { id: Relations.REMOVES_INPUT_FOR, label: 'removes input for', kind: 'Removes input for' },
  {
    id: Relations.CAUSALLY_UPSTREAM_OF_POSITIVE_EFFECT,
    label: 'causally upstream of, positive effect',
    kind: 'Undetermined',
    effect: 'Positive',
  },
  {
    id: Relations.CAUSALLY_UPSTREAM_OF_NEGATIVE_EFFECT,
    label: 'causally upstream of, negative effect',
    kind: 'Undetermined',
    effect: 'Negative',
  },
]

const UNIT_TO_MOLECULE: RelationOption[] = [
  { id: Relations.HAS_OUTPUT, label: 'has output', kind: 'Product' },
]

const MOLECULE_TO_UNIT: RelationOption[] = [
  {
    id: Relations.IS_SMALL_MOLECULE_ACTIVATOR_OF,
    label: 'is small molecule activator of',
    kind: 'Regulation',
    effect: 'Positive',
  },
  {
    id: Relations.IS_SMALL_MOLECULE_INHIBITOR_OF,
    label: 'is small molecule inhibitor of',
    kind: 'Regulation',
    effect: 'Negative',
  },
  { id: Relations.HAS_INPUT, label: 'input of', kind: 'Substrate', isReversed: true },
]

/** The relations that fit between these two. There are none between two molecules. */
export const getRelationOptions = (source: ActivityType, target: ActivityType) => {
  if (source === ActivityType.MOLECULE) {
    return target === ActivityType.MOLECULE ? [] : MOLECULE_TO_UNIT
  }
  return target === ActivityType.MOLECULE ? UNIT_TO_MOLECULE : UNIT_TO_UNIT
}
