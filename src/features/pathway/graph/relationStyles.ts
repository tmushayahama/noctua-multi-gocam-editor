import { Relations } from '@/@noctua.core/models/relations'
import { ActivityType } from '@/features/gocam/models/cam'
import type { JoinedEdge, JoinedGraph } from '@/features/gocam/services/joinServices'
import type { EdgeColor } from './colors'
import { NEUTRAL_COLOR } from './colors'

export type LineEnd = 'arrow' | 'bar' | 'circle' | 'circle-arrow' | 'square'

/** What a line ends in: its tip is at 0 0, and the line comes from the right. */
export const LINE_ENDS: Record<LineEnd, string> = {
  arrow: 'M 14 -7 0 0 14 7 11 0 Z',
  bar: 'M 5 -9 H 9 V 9 H 5 Z',
  circle: 'M 1 0 a 5 5 0 1 0 10 0 a 5 5 0 1 0 -10 0 Z',
  'circle-arrow': 'M 0 0 a 4.5 4.5 0 1 0 9 0 a 4.5 4.5 0 1 0 -9 0 Z M 22 -7 9 0 22 7 Z',
  square: 'M 1 -5 H 11 V 5 H 1 Z',
}

export interface RelationStyle {
  /** What the key says. */
  label: string
  color: EdgeColor
  isDashed?: boolean
  end: LineEnd
}

const GREEN = { line: '#008800', text: '#00590b' }
const RED = { line: '#ff0000', text: '#b00000' }
const LIGHT_GREEN = { line: '#95e095', text: '#2c6e2c' }
const LIGHT_RED = { line: '#ff9999', text: '#a33a3a' }

/**
 * The colors, dashes and ends of the GO-CAM viewer (`go-gocam-viewer`), which the Alliance pathway
 * preview shows, in the order and nearly the words of its legend.
 */
const STYLES = {
  directPositive: { label: 'Direct positive regulation', color: GREEN, end: 'arrow' },
  directNegative: { label: 'Direct negative regulation', color: RED, end: 'bar' },
  indirectPositive: {
    label: 'Indirect positive regulation',
    color: GREEN,
    isDashed: true,
    end: 'arrow',
  },
  indirectNegative: {
    label: 'Indirect negative regulation',
    color: RED,
    isDashed: true,
    end: 'bar',
  },
  providesInput: {
    label: 'Provides input for',
    color: { line: '#800080', text: '#6a006a' },
    end: 'circle-arrow',
  },
  removesInput: { label: 'Removes input for', color: LIGHT_RED, end: 'square' },
  input: { label: 'Input of', color: { line: '#6495ed', text: '#2c57a5' }, end: 'circle' },
  output: { label: 'Has output', color: { line: '#ed6495', text: '#a82a59' }, end: 'circle' },
  constitutive: {
    label: 'Immediately constitutively upstream',
    color: LIGHT_GREEN,
    end: 'circle',
  },
  upstreamPositive: {
    label: 'Upstream, positive effect',
    color: LIGHT_GREEN,
    isDashed: true,
    end: 'arrow',
  },
  upstreamNegative: {
    label: 'Upstream, negative effect',
    color: LIGHT_RED,
    isDashed: true,
    end: 'bar',
  },
  other: { label: 'Other relation', color: NEUTRAL_COLOR, end: 'arrow' },
} satisfies Record<string, RelationStyle>

const STYLE_BY_RELATION: Partial<Record<string, RelationStyle>> = {
  [Relations.DIRECTLY_POSITIVELY_REGULATES]: STYLES.directPositive,
  [Relations.IS_SMALL_MOLECULE_ACTIVATOR_OF]: STYLES.directPositive,
  [Relations.DIRECTLY_NEGATIVELY_REGULATES]: STYLES.directNegative,
  [Relations.IS_SMALL_MOLECULE_INHIBITOR_OF]: STYLES.directNegative,
  [Relations.INDIRECTLY_POSITIVELY_REGULATES]: STYLES.indirectPositive,
  [Relations.POSITIVELY_REGULATES]: STYLES.indirectPositive,
  [Relations.INDIRECTLY_NEGATIVELY_REGULATES]: STYLES.indirectNegative,
  [Relations.NEGATIVELY_REGULATES]: STYLES.indirectNegative,
  [Relations.PROVIDES_INPUT_FOR]: STYLES.providesInput,
  [Relations.REMOVES_INPUT_FOR]: STYLES.removesInput,
  [Relations.HAS_INPUT]: STYLES.input,
  [Relations.HAS_OUTPUT]: STYLES.output,
  [Relations.IMMEDIATELY_CONSTITUTIVELY_UPSTREAM_OF]: STYLES.constitutive,
  [Relations.CAUSALLY_UPSTREAM_OF_POSITIVE_EFFECT]: STYLES.upstreamPositive,
  [Relations.CAUSALLY_UPSTREAM_OF_OR_WITHIN_POSITIVE_EFFECT]: STYLES.upstreamPositive,
  [Relations.CAUSALLY_UPSTREAM_OF_NEGATIVE_EFFECT]: STYLES.upstreamNegative,
  [Relations.CAUSALLY_UPSTREAM_OF_OR_WITHIN_NEGATIVE_EFFECT]: STYLES.upstreamNegative,
}

export const getRelationStyle = (relationId: string): RelationStyle =>
  STYLE_BY_RELATION[relationId] ?? STYLES.other

/** The kinds of lines these relations need, in the order of the legend. */
export const getUsedStyles = (relationIds: string[]): RelationStyle[] => {
  const used = new Set(relationIds.map(getRelationStyle))
  return Object.values<RelationStyle>(STYLES).filter(style => used.has(style))
}

/** An input reads better flowing into the unit, though the model states it the other way around. */
export const isDrawnReversed = ({ id, targetId }: JoinedEdge, moleculeUids: Set<string>) =>
  id === Relations.HAS_INPUT && moleculeUids.has(targetId)

export const getMoleculeUids = ({ activities }: Pick<JoinedGraph, 'activities'>) =>
  new Set(activities.filter(({ type }) => type === ActivityType.MOLECULE).map(({ uid }) => uid))
