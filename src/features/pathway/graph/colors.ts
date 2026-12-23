import { Relations } from '@/@noctua.core/models/relations'

export const UNIT_COLOR = '#c8e6c9'
export const MOLECULE_COLOR = { fill: '#b2dfdb', stroke: '#80cbc4' }

interface EdgeColor {
  line: string
  text: string
}

const POSITIVE: EdgeColor = { line: '#43a047', text: '#2e7d32' }
const NEGATIVE: EdgeColor = { line: '#e53935', text: '#c62828' }
const NEUTRAL: EdgeColor = { line: '#757575', text: '#424242' }
const OTHER: EdgeColor = { line: 'black', text: 'black' }

const EDGE_COLORS: Partial<Record<string, EdgeColor>> = {
  [Relations.POSITIVELY_REGULATES]: POSITIVE,
  [Relations.DIRECTLY_POSITIVELY_REGULATES]: POSITIVE,
  [Relations.INDIRECTLY_POSITIVELY_REGULATES]: POSITIVE,
  [Relations.CAUSALLY_UPSTREAM_OF_POSITIVE_EFFECT]: POSITIVE,
  [Relations.CAUSALLY_UPSTREAM_OF_OR_WITHIN_POSITIVE_EFFECT]: POSITIVE,
  [Relations.IS_SMALL_MOLECULE_ACTIVATOR_OF]: POSITIVE,

  [Relations.NEGATIVELY_REGULATES]: NEGATIVE,
  [Relations.DIRECTLY_NEGATIVELY_REGULATES]: NEGATIVE,
  [Relations.INDIRECTLY_NEGATIVELY_REGULATES]: NEGATIVE,
  [Relations.CAUSALLY_UPSTREAM_OF_NEGATIVE_EFFECT]: NEGATIVE,
  [Relations.CAUSALLY_UPSTREAM_OF_OR_WITHIN_NEGATIVE_EFFECT]: NEGATIVE,
  [Relations.IS_SMALL_MOLECULE_INHIBITOR_OF]: NEGATIVE,

  [Relations.CAUSALLY_UPSTREAM_OF]: NEUTRAL,
  [Relations.CAUSALLY_UPSTREAM_OF_OR_WITHIN]: NEUTRAL,
  [Relations.IMMEDIATELY_CONSTITUTIVELY_UPSTREAM_OF]: NEUTRAL,
  [Relations.PROVIDES_INPUT_FOR]: NEUTRAL,
  [Relations.REMOVES_INPUT_FOR]: NEUTRAL,
}

export const getEdgeColor = (relationId: string): EdgeColor => EDGE_COLORS[relationId] ?? OTHER
