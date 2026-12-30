/** Text on the canvas, and what is said more quietly. */
export const INK_COLOR = '#13233f'
export const MUTED_COLOR = '#50617c'

/** Proteins and small molecules, as in a drawing of a cell. */
export const UNIT_COLOR = '#c5cefa'
export const UNIT_EDGE_COLOR = '#7484da'
export const MOLECULE_COLOR = { fill: '#ffd25a', stroke: '#d1960a' }

/** The heads and tails of the lipids around a cell, and what is inside. */
export const MEMBRANE_COLOR = { head: '#6d9bd3', tail: '#cfe0f5', inside: '#f3f8ff' }
export const ORGANELLE_COLOR = { head: '#dcae3c', tail: '#f8e8bb', inside: '#fffbf0' }

/** What the graph lies on: the inside of a cell, with the proteins that crowd it. */
export const INSIDE_COLOR = { base: '#e4ecf7', crowd: ['#dee7f4', '#e0e9f5', '#dbe5f3'] }

/** With boxes colored by "Shared". Gold is where models meet, as in the logo. */
export const SHARED_COLOR = '#fdc93f'
export const SINGLE_COLOR = '#f1f4f9'

/** The viewer "Boxes": plain, so that gold stands out. */
export const PLAIN_CANVAS_COLOR = '#f5f8fc'
export const PLAIN_UNIT_COLOR = { fill: '#ffffff', stroke: '#7d92b3' }
export const PLAIN_SHARED_COLOR = { fill: '#ffe08a', stroke: '#b07d08' }
/** As in the GO-CAM viewer. */
export const PLAIN_MOLECULE_COLOR = { fill: '#b2dfdb', stroke: '#5fa39d' }
/** In the network, where molecules are too small for so light a color. */
export const MOLECULE_DOT_COLOR = '#80cbc4'
export const PLAIN_GROUP_COLORS = {
  cell: { fill: '#eaf1fb', stroke: '#8fb0dc' },
  organelle: { fill: '#f9fbff', stroke: '#b9cbe4' },
}

/** For what the app works out itself, and is not in a model. No relation has these colors. */
export const CHEMICAL_LINK_COLOR = { line: '#b27700', text: '#754d00', fill: '#fff2c9' }
export const PROTEIN_LINK_COLOR = { line: '#00838f', text: '#005b64' }
export const NEAR_MISS_COLOR = { line: '#5a4a42', text: '#463831' }

export const SELECTED_COLOR = '#1746d8'
/** The outline of a unit without a cell type. */
export const NO_CELL_COLOR = '#d9480f'

/** Neighbors in the list are far apart. The first ones are not the red and green of relations. */
const getModelHue = (index: number) => Math.round(205 + index * 137.5) % 360

/** A light color for a model, by its place in the list. */
export const getModelColor = (index: number, lightness = 78) =>
  // With commas, which Cytoscape needs.
  `hsl(${getModelHue(index)}, 65%, ${lightness}%)`

/** The same color, strong enough for a small bead. Yellow to cyan look lighter than the rest. */
export const getModelBead = (index: number) => {
  const hue = getModelHue(index)
  return getModelColor(index, hue > 40 && hue < 200 ? 43 : 58)
}

/** Dark enough for white letters on it. */
export const getModelChip = (index: number) => {
  const hue = getModelHue(index)
  return getModelColor(index, hue > 40 && hue < 200 ? 29 : 42)
}

export interface EdgeColor {
  line: string
  text: string
}

/** For a relation without a style of its own, see `relationStyles.ts`. */
export const NEUTRAL_COLOR: EdgeColor = { line: '#5d6f8a', text: '#3d4d66' }
