import type { UnitField } from '../services/unitFields'

/** What the curator can add to the join rule. The names are part of shared links. */
export type JoinOption = 'cell' | 'components' | 'location' | 'io' | 'molecules'

interface JoinOptionInfo {
  label: string
  /** Fields that must match too. None for the option about molecules. */
  fields: UnitField[]
  /** Why units are apart, in the checks. */
  reason?: string
}

/** In the order they are shown. */
export const JOIN_OPTIONS: Record<JoinOption, JoinOptionInfo> = {
  cell: { label: 'Same cell type', fields: ['cellType'], reason: 'Cell type differs' },
  components: {
    label: 'Same complex components',
    fields: ['components'],
    reason: 'Components differ',
  },
  location: { label: 'Same location', fields: ['location'], reason: 'Location differs' },
  io: {
    label: 'Same inputs and outputs',
    fields: ['inputs', 'outputs'],
    reason: 'Inputs or outputs differ',
  },
  molecules: { label: 'Join molecules inside the cell', fields: [] },
}

export const isJoinOption = (name: string): name is JoinOption => name in JOIN_OPTIONS
