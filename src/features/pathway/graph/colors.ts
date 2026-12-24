import { Relations } from '@/@noctua.core/models/relations'

export const UNIT_COLOR = '#c8e6c9'
export const MOLECULE_COLOR = { fill: '#b2dfdb', stroke: '#80cbc4' }

/** With boxes colored by "Shared". */
export const SHARED_COLOR = '#ffe082'
export const SINGLE_COLOR = '#eeeeee'

/** For what the app works out itself, and is not in a model. */
export const CHEMICAL_LINK_COLOR = { line: '#7e57c2', text: '#4527a0', fill: '#ede7f6' }
export const NEAR_MISS_COLOR = { line: '#f9a825', text: '#8d5a00' }

export const SELECTED_COLOR = '#1e88e5'
/** The outline of a unit without a cell type. */
export const NO_CELL_COLOR = '#ef6c00'

/** A light color for a model, by its place in the list. Neighbors in the list are far apart. */
export const getModelColor = (index: number, lightness = 78) =>
  `hsl(${Math.round(index * 137.5) % 360} 65% ${lightness}%)`

export interface EdgeColor {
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
