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
export type JoinOption =
  | 'cell'
  | 'anatomy'
  | 'location'
  | 'components'
  | 'during'
  | 'inputs'
  | 'outputs'
  | 'downstream'
  | 'molecules'

interface JoinOptionInfo {
  label: string
  /** The field that must match too. None when it is not about the terms of a unit. */
  field?: UnitField
  /** Why units are apart, in the checks. */
  reason?: string
}

/** In the order they are shown. */
export const JOIN_OPTIONS: Record<JoinOption, JoinOptionInfo> = {
  cell: { label: 'Same cell type', field: 'cellType', reason: 'Cell type differs' },
  anatomy: { label: 'Same anatomy', field: 'anatomy', reason: 'Anatomy differs' },
  location: { label: 'Same location', field: 'location', reason: 'Location differs' },
  components: {
    label: 'Same complex components',
    field: 'components',
    reason: 'Components differ',
  },
  during: {
    label: 'Same "happens during"',
    field: 'during',
    reason: '"Happens during" differs',
  },
  inputs: { label: 'Same inputs', field: 'inputs', reason: 'Inputs differ' },
  outputs: { label: 'Same outputs', field: 'outputs', reason: 'Outputs differ' },
  downstream: { label: 'Same downstream units', reason: 'Downstream units differ' },
  molecules: { label: 'Join molecules inside the cell' },
}

export const isJoinOption = (name: string): name is JoinOption => Object.hasOwn(JOIN_OPTIONS, name)

/** What the curator joined or split by hand, by the uid of the units. It only changes the drawing. */
export interface JoinExceptions {
  /** Units that share a box, in groups. */
  joined: string[][]
  /** Units that don't join those of other models. */
  split: string[]
}

/** When units of different models are drawn as one box. */
export interface JoinRule {
  match: MatchRule
  options: JoinOption[]
  exceptions?: JoinExceptions
  /** Units of different cell types never share a box, also not by hand. */
  isPerCell?: boolean
}

/** Rules to choose in one click, in the order they are shown. */
export const JOIN_PRESETS: { label: string; rule: JoinRule }[] = [
  { label: 'Default', rule: { match: DEFAULT_MATCH_RULE, options: [] } },
  {
    label: 'PomBase-like',
    rule: { match: 'both', options: ['location', 'during', 'inputs', 'outputs'] },
  },
]
