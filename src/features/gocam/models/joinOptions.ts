import type { UnitField } from '../services/unitFields'

/** What must be the same, besides the enabler. The names are part of shared links. */
export type MatchRule = 'process' | 'function' | 'both'

/** The fields a match can be about. */
export const MATCH_FIELDS = ['function', 'process'] as const
export type MatchField = (typeof MATCH_FIELDS)[number]

interface MatchRuleInfo {
  label: string
  fields: MatchField[]
}

/** In the order they are shown. */
export const MATCH_RULES: Record<MatchRule, MatchRuleInfo> = {
  function: { label: 'Function', fields: ['function'] },
  process: { label: 'Process', fields: ['process'] },
  both: { label: 'Function and process', fields: ['function', 'process'] },
}

export const DEFAULT_MATCH_RULE: MatchRule = 'function'

export const isMatchRule = (name: string): name is MatchRule => Object.hasOwn(MATCH_RULES, name)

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

/** When units of different models are drawn as one box. */
export interface JoinRule {
  match: MatchRule
  options: JoinOption[]
}
