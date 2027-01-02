import { connectors, dia, g, shapes } from '@joint/core'
import type { BoxRow, JoinedEdge } from '@/features/gocam/services/joinServices'
import { splitName } from '@/features/gocam/services/names'
import { getBlobPath } from './blobs'
import type { EdgeColor } from './colors'
import {
  CHEMICAL_LINK_COLOR,
  getModelBead,
  getModelColor,
  INK_COLOR,
  MEMBRANE_COLOR,
  MOLECULE_COLOR,
  MUTED_COLOR,
  ORGANELLE_COLOR,
  PLAIN_GROUP_COLORS,
  SELECTED_COLOR,
  UNIT_COLOR,
  UNIT_EDGE_COLOR,
} from './colors'
import type { DrawnModel } from './modelBoxes'
import { getRelationStyle, LINE_ENDS } from './relationStyles'

/** Tells 1, l and I apart, and 0 and O, which matters in names like OPN1LW. */
export const FONT_NAME = 'Atkinson Hyperlegible Next'
export const FONT_FAMILY = `'${FONT_NAME}', 'Helvetica Neue', Arial, sans-serif`
export const BOX_WIDTH = 256
/** Left and right of the text in a unit. */
const MARGIN = 27
const HEADER_HEIGHT = 68
const HEADER_LINE = 18
/** The bumps of a protein, and the window in it with the terms. */
const BUMPS = { depth: 13, radius: 58 }
/** Far away there is no window, so the shape can be more like that of a protein. */
const FAR_BUMPS = { depth: 28, radius: 112 }
const SHEET_LEFT = 16
const SHEET_BOTTOM = 19
/** A row with one line of text. A second line makes it higher. */
const ROW_HEIGHT = 21
const ROW_LINE = 13
/** Where the terms start, right of their relations. */
const TERM_LEFT = 86
const MOLECULE_SIZE = 120
const CHEMICAL_NODE_SIZE = { width: 160, height: 60 }
export const ROWS = 'rows'
const BEADS = 'beads'
const BEAD_SIZE = 11
/** Around a protein that is far away. */
const FAR_BEAD_SIZE = 34

/** The title above what is in a cell, organelle or model, the room around it, and its least width. */
export interface Frame {
  titleHeight: number
  padding: number
  minWidth: number
}
/** Titles of models are long, so they get three lines and some room. */
export const MODEL_FRAME: Frame = { titleHeight: 104, padding: 36, minWidth: 380 }

/** A box with round corners, as large as the element. */
const getBoxPath = (radius: number) => {
  const corner = `A ${radius} ${radius} 0 0 1`
  return [
    `M ${radius} 0 H calc(w-${radius}) ${corner} calc(w) ${radius}`,
    `V calc(h-${radius}) ${corner} calc(w-${radius}) calc(h)`,
    `H ${radius} ${corner} 0 calc(h-${radius})`,
    `V ${radius} ${corner} ${radius} 0 Z`,
  ].join(' ')
}

let context: CanvasRenderingContext2D | null = null
export const measure = (text: string, font: string) => {
  context ??= document.createElement('canvas').getContext('2d')
  if (!context) return 0
  context.font = `${font} ${FONT_FAMILY}`
  return context.measureText(text).width
}

/** How many lines a text takes, up to two. JointJS breaks a line a little early. */
export const countLines = (text: string, fullWidth: number, font: string) => {
  const width = fullWidth * 0.97
  const words = text.split(' ')
  let line = words[0]
  if (measure(line, font) > width) return 2
  for (const word of words.slice(1)) {
    line += ` ${word}`
    if (measure(line, font) > width) return 2
  }
  return 1
}

/**
 * The name in large letters, shown instead of the other text when zoomed out. Short names get the
 * largest letters that fit.
 */
export const getFarLabelAttrs = (label: string, width: number, height: number) => {
  const text = splitName(label).name
  const longestWord = Math.max(...text.split(' ').map(word => measure(word, '700 10px') / 10))
  return { text, fontSize: Math.min(60, height / 2, Math.max(14, (width * 0.76) / longestWord)) }
}

export const farLabel = {
  x: 'calc(w/2)',
  y: 'calc(h/2)',
  fontFamily: FONT_FAMILY,
  fontWeight: 700,
  fill: INK_COLOR,
  textAnchor: 'middle',
  textVerticalAnchor: 'middle',
  textWrap: { width: '80%', height: '64%', ellipsis: true },
}

const rowPosition: dia.Element.PortPositionCallback = rows => rows.map(({ y }) => new g.Point(0, y))

export const beadPosition: dia.Element.PortPositionCallback = beads =>
  beads.map(({ x, y }) => new g.Point(x, y))

/** Up close in a row under the name, and from far away bound to the lower side of the protein. */
const getBeads = (colors: string[], y: number, height: number) =>
  colors.map((fill, index): dia.Element.Port => {
    const step = Math.min(BEAD_SIZE + 2, (BOX_WIDTH - 2 * MARGIN - 62) / colors.length)
    const x = MARGIN + BEAD_SIZE / 2 + index * step
    const farStep = Math.min(FAR_BEAD_SIZE + 4, (BOX_WIDTH - 50) / colors.length)
    const fromMiddle = (index - (colors.length - 1) / 2) * farStep
    return {
      group: BEADS,
      args: { x, y },
      attrs: {
        bead: { fill },
        farBead: {
          fill,
          cx: BOX_WIDTH / 2 + fromMiddle - x,
          cy: height - 14 - fromMiddle ** 2 / 420 - y,
        },
      },
    }
  })

const rowText = {
  y: 'calc(h/2)',
  fontFamily: FONT_FAMILY,
  textAnchor: 'start',
  textVerticalAnchor: 'middle',
}

export const rowMarkup: dia.MarkupJSON = [
  { tagName: 'text', selector: 'relation' },
  { tagName: 'text', selector: 'term' },
]

export const rowGroup: dia.Element.PortGroup = {
  position: rowPosition,
  markup: rowMarkup,
  attrs: {
    relation: { ...rowText, fontSize: 10, fill: MUTED_COLOR },
    term: { ...rowText, fontSize: 12, lineHeight: ROW_LINE, fill: INK_COLOR },
  },
}

/** A row for each term, below each other from `top`. */
export const createRows = (
  rows: BoxRow[],
  top: number,
  { width: boxWidth, margin, termLeft } = {
    width: BOX_WIDTH,
    margin: MARGIN,
    termLeft: TERM_LEFT,
  }
) => {
  let y = top
  const ports = rows.map(({ relation, term, depth }) => {
    const relationLeft = margin + Math.min(depth, 3) * 7
    const relationWidth = termLeft - relationLeft - 6
    const x = relation ? termLeft : margin
    const termWidth = boxWidth - x - margin
    const font = relation ? '400 12px' : '500 12px'
    const lines = Math.max(
      countLines(term, termWidth, font),
      relation ? countLines(relation, relationWidth, '400 10px') : 1
    )
    const height = ROW_HEIGHT + (lines - 1) * ROW_LINE
    const port = {
      group: ROWS,
      args: { y },
      size: { width: boxWidth, height },
      attrs: {
        relation: {
          text: relation,
          x: relationLeft,
          textWrap: { width: relationWidth, maxLineCount: 2, ellipsis: true },
        },
        term: {
          text: term,
          x,
          fontWeight: relation ? 400 : 500,
          textWrap: { width: termWidth, maxLineCount: 2, ellipsis: true },
        },
      },
    }
    y += height
    return port
  })
  return { ports, bottom: y }
}

export interface UnitBoxOptions {
  uid: string
  label: string
  rows: BoxRow[]
  count: string
  /** The number and color of each model that has the unit. */
  chips: { number: number; color: string; beadColor: string }[]
}

/** A unit, drawn as a protein: the enabler, a bead per model, and a window with a row per term. */
export class NodeCellList extends dia.Element {
  override defaults() {
    return {
      ...super.defaults,
      type: 'noctua.NodeCellList',
      size: { width: BOX_WIDTH, height: HEADER_HEIGHT },
      attrs: {
        root: { cursor: 'move' },
        shadow: { transform: 'translate(0 5)', fill: INK_COLOR, fillOpacity: 0.16 },
        body: { fill: UNIT_COLOR, stroke: UNIT_EDGE_COLOR },
        farBody: { fill: UNIT_COLOR, stroke: UNIT_EDGE_COLOR },
        farShine: {
          cx: 'calc(0.36*w)',
          cy: 'calc(0.19*h)',
          rx: 'calc(0.15*w)',
          ry: 'calc(0.045*h)',
          fill: 'white',
          fillOpacity: 0.55,
        },
        sheet: { x: SHEET_LEFT, width: `calc(w-${2 * SHEET_LEFT})`, rx: 18, ry: 18, fill: 'white' },
        label: {
          x: MARGIN,
          fontFamily: FONT_FAMILY,
          fontWeight: 700,
          fontSize: 16,
          lineHeight: HEADER_LINE,
          fill: INK_COLOR,
          textVerticalAnchor: 'middle',
        },
        count: {
          x: `calc(w-${MARGIN})`,
          fontFamily: FONT_FAMILY,
          fontWeight: 500,
          fontSize: 11.5,
          fill: INK_COLOR,
          textAnchor: 'end',
          textVerticalAnchor: 'middle',
        },
        farLabel: { ...farLabel, y: 'calc(h/2-6)' },
      },
      ports: {
        groups: {
          [ROWS]: rowGroup,
          [BEADS]: {
            position: beadPosition,
            markup: [
              { tagName: 'circle', selector: 'bead' },
              { tagName: 'circle', selector: 'farBead' },
            ],
            attrs: {
              bead: { r: BEAD_SIZE / 2, stroke: 'white', strokeWidth: 1.5 },
              farBead: { r: FAR_BEAD_SIZE / 2, stroke: 'white', strokeWidth: 5 },
            },
          },
        },
        items: [],
      },
    }
  }

  override preinitialize() {
    this.markup = [
      { tagName: 'path', selector: 'shadow' },
      { tagName: 'path', selector: 'body' },
      { tagName: 'path', selector: 'farBody' },
      { tagName: 'ellipse', selector: 'farShine' },
      { tagName: 'rect', selector: 'sheet' },
      { tagName: 'text', selector: 'label' },
      { tagName: 'text', selector: 'count' },
      { tagName: 'text', selector: 'farLabel' },
    ]
  }

  static create({ uid, label, rows, count, chips }: UnitBoxOptions): NodeCellList {
    const box = new NodeCellList({ id: uid })
    const labelWidth = BOX_WIDTH - 2 * MARGIN
    const headerHeight =
      HEADER_HEIGHT + (countLines(label, labelWidth, '700 16px') - 1) * HEADER_LINE
    const { name, code } = splitName(label)
    box.attr({
      label: {
        text: label,
        y: (headerHeight - 4) / 2,
        textWrap: { width: labelWidth, maxLineCount: 2, ellipsis: true },
        annotations: !code
          ? []
          : [
              {
                start: name.length,
                end: label.length,
                attrs: { 'font-weight': 400, 'font-size': 12, 'fill-opacity': 0.75 },
              },
            ],
      },
      count: { text: count, y: headerHeight - 15 },
      sheet: { y: headerHeight, height: `calc(h-${headerHeight + SHEET_BOTTOM})` },
    })

    const { ports, bottom } = createRows(rows, headerHeight + 6)
    const height = bottom + 6 + SHEET_BOTTOM
    const beads = chips.map(({ beadColor }) => beadColor)
    box.addPorts([...ports, ...getBeads(beads, headerHeight - 15, height)])
    const getPath = (bumps: typeof BUMPS) =>
      getBlobPath(splitName(label).name, { width: BOX_WIDTH, height, ...bumps })
    const d = getPath(BUMPS)
    box.attr({
      shadow: { d },
      body: { d },
      farBody: { d: getPath(FAR_BUMPS) },
      farLabel: getFarLabelAttrs(label, BOX_WIDTH - 16, height),
    })
    box.resize(BOX_WIDTH, height)
    return box
  }
}

/** A small molecule, drawn as a ball. */
export class NodeCellMolecule extends dia.Element {
  override defaults() {
    return {
      ...super.defaults,
      type: 'noctua.NodeCellMolecule',
      size: { width: MOLECULE_SIZE, height: MOLECULE_SIZE },
      attrs: {
        root: { cursor: 'move' },
        body: {
          cx: 'calc(w/2)',
          cy: 'calc(h/2)',
          r: 'calc(w/2)',
          strokeWidth: 2,
          ...MOLECULE_COLOR,
        },
        shine: {
          cx: 'calc(0.36*w)',
          cy: 'calc(0.2*h)',
          rx: 'calc(0.17*w)',
          ry: 'calc(0.075*h)',
          transform: 'rotate(-24 43 24)',
          fill: 'white',
          fillOpacity: 0.75,
        },
        label: {
          x: 'calc(w/2)',
          fontFamily: FONT_FAMILY,
          fontSize: 12,
          fontWeight: 700,
          fill: INK_COLOR,
          textAnchor: 'middle',
          textVerticalAnchor: 'middle',
          textWrap: { width: '82%', maxLineCount: 3, ellipsis: true },
        },
        place: {
          x: 'calc(w/2)',
          y: 'calc(0.75*h)',
          fontFamily: FONT_FAMILY,
          fontSize: 10.5,
          fill: INK_COLOR,
          textAnchor: 'middle',
          textVerticalAnchor: 'middle',
          textWrap: { width: '68%', maxLineCount: 3, ellipsis: true },
        },
        farLabel,
      },
    }
  }

  override preinitialize() {
    this.markup = [
      { tagName: 'circle', selector: 'body' },
      { tagName: 'ellipse', selector: 'shine' },
      { tagName: 'text', selector: 'label' },
      { tagName: 'text', selector: 'place' },
      { tagName: 'text', selector: 'farLabel' },
    ]
  }

  static create(uid: string, name: string, location: string, count: string) {
    const molecule = new NodeCellMolecule({ id: uid })
    const place = [location && `in ${location}`, count].filter(Boolean).join('\n')
    molecule.attr('label', { text: name, y: place ? 'calc(0.42*h)' : 'calc(h/2)' })
    molecule.attr('place/text', place)
    molecule.attr('farLabel', getFarLabelAttrs(name, MOLECULE_SIZE, MOLECULE_SIZE))
    return molecule
  }
}

/** A chemical that links models. Dashed, because no model has it. */
export class ChemicalNode extends dia.Element {
  override defaults() {
    return {
      ...super.defaults,
      type: 'noctua.ChemicalNode',
      size: CHEMICAL_NODE_SIZE,
      attrs: {
        root: { cursor: 'move' },
        body: {
          width: 'calc(w)',
          height: 'calc(h)',
          rx: 30,
          ry: 30,
          fill: CHEMICAL_LINK_COLOR.fill,
          strokeWidth: 2,
          strokeDasharray: '6 4',
        },
        label: {
          x: 'calc(w/2)',
          y: 'calc(h/2)',
          fontFamily: FONT_FAMILY,
          fontSize: 12,
          fontWeight: 500,
          fill: CHEMICAL_LINK_COLOR.text,
          textAnchor: 'middle',
          textVerticalAnchor: 'middle',
          textWrap: { width: '88%', height: '88%', ellipsis: true },
        },
        farLabel,
      },
    }
  }

  override preinitialize() {
    this.markup = [
      { tagName: 'rect', selector: 'body' },
      { tagName: 'text', selector: 'label' },
      { tagName: 'text', selector: 'farLabel' },
    ]
  }

  static create(uid: string, chemical: string, place: string) {
    const node = new ChemicalNode({ id: uid })
    node.attr('label/text', `${chemical}\n${place}`)
    node.attr(
      'farLabel',
      getFarLabelAttrs(chemical, CHEMICAL_NODE_SIZE.width, CHEMICAL_NODE_SIZE.height)
    )
    return node
  }

  setSelected(isSelected: boolean) {
    this.attr('body', {
      stroke: isSelected ? SELECTED_COLOR : CHEMICAL_LINK_COLOR.line,
      strokeWidth: isSelected ? 5 : 2,
    })
  }
}

const MEMBRANES = {
  cell: {
    colors: MEMBRANE_COLOR,
    head: 15,
    thickness: 29,
    bumps: { depth: 62, radius: 330 },
    title: { height: 200, fontSize: 58 },
    padding: 124,
  },
  organelle: {
    colors: ORGANELLE_COLOR,
    head: 8,
    thickness: 15,
    bumps: { depth: 18, radius: 110 },
    title: { height: 104, fontSize: 26 },
    padding: 56,
  },
}
type CellKind = keyof typeof MEMBRANES

/** Wide enough for the whole title. */
export const getCellFrame = (label: string, kind: CellKind): Frame => {
  const { title, padding } = MEMBRANES[kind]
  return {
    titleHeight: title.height,
    padding,
    minWidth: measure(label, `700 ${title.fontSize}px`) * 1.05,
  }
}

/** The same as plain boxes. */
const PLAIN_GROUPS = {
  cell: { colors: PLAIN_GROUP_COLORS.cell, fontSize: 30, titleHeight: 76, padding: 40 },
  organelle: { colors: PLAIN_GROUP_COLORS.organelle, fontSize: 20, titleHeight: 56, padding: 28 },
}

export const getPlainFrame = (label: string, kind: CellKind): Frame => {
  const { fontSize, titleHeight, padding } = PLAIN_GROUPS[kind]
  return { titleHeight, padding, minWidth: measure(label, `700 ${fontSize}px`) * 1.05 }
}

/** A cell type, an organelle inside one, or a model. Units and molecules are dragged in and out. */
export class CellBox extends dia.Element {
  override defaults() {
    return {
      ...super.defaults,
      type: 'noctua.CellBox',
      attrs: {
        body: { fill: 'none' },
        lipids: { fill: 'none', cursor: 'move' },
        outerHeads: { fill: 'none', strokeLinecap: 'round', cursor: 'move' },
        innerHeads: { fill: 'none', strokeLinecap: 'round', cursor: 'move' },
        label: {
          cursor: 'move',
          x: MODEL_FRAME.padding,
          y: MODEL_FRAME.titleHeight / 2 + 4,
          fontFamily: FONT_FAMILY,
          fontWeight: 700,
          // Drawn by a `BoxTitle`, above the lines.
          fill: 'transparent',
          textVerticalAnchor: 'middle',
          textWrap: {
            width: `calc(w-${2 * MODEL_FRAME.padding})`,
            maxLineCount: 3,
            ellipsis: true,
          },
        },
      },
    }
  }

  override preinitialize() {
    this.markup = [
      { tagName: 'path', selector: 'body' },
      { tagName: 'path', selector: 'lipids' },
      { tagName: 'path', selector: 'outerHeads' },
      { tagName: 'path', selector: 'innerHeads' },
      { tagName: 'text', selector: 'label' },
      { tagName: 'text', selector: 'farTitle' },
    ]
  }

  /** With a membrane of two layers of lipids. Its size follows from what is in it, later. */
  static create(id: string, label: string, kind: CellKind): CellBox {
    // Below the arrows, with organelles above the cell they are in.
    const box = new CellBox({ id, z: kind === 'cell' ? -3 : -2 })
    const { colors, head, thickness, bumps, title, padding } = MEMBRANES[kind]
    const heads = { stroke: colors.head, strokeWidth: head, strokeDasharray: `0 ${head + 1.5}` }
    box.attr({
      label: {
        text: label,
        fontSize: title.fontSize,
        x: 'calc(w/2)',
        y: title.height * 0.6,
        textAnchor: 'middle',
        textWrap: { width: `calc(w-${2 * padding - 20})`, maxLineCount: 1 },
      },
      body: { fill: colors.inside },
      lipids: { stroke: colors.tail, strokeWidth: thickness },
      outerHeads: heads,
      innerHeads: heads,
    })
    box.on('change:size', () => {
      const getPath = (inset: number) =>
        getBlobPath(label, { ...box.size(), ...bumps, inset: inset + head / 2 })
      box.attr({
        body: { d: getPath(-head / 2) },
        lipids: { d: getPath(thickness / 2) },
        outerHeads: { d: getPath(0) },
        innerHeads: { d: getPath(thickness) },
      })
    })
    return box
  }

  static createPlain(id: string, label: string, kind: CellKind): CellBox {
    const box = new CellBox({ id, z: kind === 'cell' ? -3 : -2 })
    const { colors, fontSize, titleHeight, padding } = PLAIN_GROUPS[kind]
    box.attr({
      body: { d: getBoxPath(14), ...colors, strokeWidth: 2 },
      label: {
        text: label,
        fontSize,
        x: padding,
        y: titleHeight / 2 + 2,
        textWrap: { width: `calc(w-${2 * padding - 20})`, maxLineCount: 1 },
      },
    })
    return box
  }

  /** Without the empty room around it. */
  getTitleArea() {
    const { x: left, y: top } = this.position()
    const { x, y, text, fontSize } = this.attr('label') as Record<string, number | string>
    const { width } = this.size()
    const textWidth = Math.min(width, measure(String(text), `700 ${fontSize}px`))
    return {
      // The title of a cell in "Cell drawing" is in the middle.
      x: left + (typeof x === 'number' ? x : (width - textWidth) / 2),
      y: top + Number(fontSize) / 2,
      width: textWidth,
      height: 2 * Number(y) - Number(fontSize),
    }
  }

  static getModelBoxId = (modelId: string) => `box of ${modelId}`

  /** The model that this is the box of, if it is one. */
  static getModelId = (boxId: dia.Cell.ID) => String(boxId).match(/^box of (.+)/)?.[1]

  static createForModel({ id, title, isInProduction, index }: DrawnModel): CellBox {
    const box = new CellBox({ id: CellBox.getModelBoxId(id), z: -3 })
    box.attr({
      root: { title },
      body: {
        d: getBoxPath(14),
        fill: getModelColor(index, 96),
        stroke: getModelBead(index),
        strokeWidth: 3,
        strokeDasharray: isInProduction ? 'none' : '16 10',
      },
      // A click on the title shows the preview of the model.
      label: { text: `${index + 1} · ${title}`, fontSize: 21, cursor: 'pointer' },
      farTitle: {
        text: `${index + 1} · ${title}`,
        x: MODEL_FRAME.padding,
        y: MODEL_FRAME.titleHeight / 2 + 4,
        fontFamily: FONT_FAMILY,
        fontSize: 34,
        fontWeight: 700,
        fill: 'transparent',
        cursor: 'pointer',
        textVerticalAnchor: 'middle',
        textWrap: {
          width: `calc(w-${2 * MODEL_FRAME.padding})`,
          maxLineCount: 2,
          ellipsis: true,
        },
      },
    })
    return box
  }
}

const LINE_WIDTH = 2.25
const SELECTED_LINE_WIDTH = 5
const DASHES = '8 5'
/** With round ends, these are dots. */
const DOTS = '0.1 6'

const getFrame = (width: number, height: number) => ({
  x: -width / 2,
  y: -height / 2,
  width,
  height,
})

/** The text on a line, in a small box. */
const createLineLabel = (label: string, { line, text }: EdgeColor): dia.Link.Label => ({
  markup: [
    { tagName: 'rect', selector: 'labelBody' },
    { tagName: 'text', selector: 'labelText' },
  ],
  attrs: {
    labelText: {
      text: label,
      fill: text,
      fontFamily: FONT_FAMILY,
      fontSize: 10.5,
      fontWeight: 500,
      textAnchor: 'middle',
      textVerticalAnchor: 'middle',
    },
    labelBody: {
      // Not from the text itself, which is measured wrong while the graph is small.
      ...getFrame(measure(label, '500 10.5px') + 18, 20),
      fill: 'white',
      stroke: line,
      strokeOpacity: 0.35,
      strokeWidth: 1,
      rx: 10,
      ry: 10,
    },
  },
})

/** A relation, drawn as in the GO-CAM viewer. */
export class NodeLink extends shapes.standard.Link {
  override defaults() {
    return { ...super.defaults, type: 'noctua.NodeLink' }
  }

  static create({ uid, id }: JoinedEdge, label: string, sourceId: string, targetId: string) {
    const { color, isDashed, end } = getRelationStyle(id)
    const link = new NodeLink({
      id: uid,
      source: { id: sourceId },
      target: { id: targetId },
      z: -1,
    })
    if (sourceId === targetId) {
      // Between two copies in one box: a loop on its right side.
      const getEnd = (dy: number) => ({
        id: sourceId,
        anchor: { name: 'right' as const, args: { dy } },
        connectionPoint: { name: 'anchor' as const },
      })
      const { RIGHT } = connectors.curve.TangentDirections
      link.source(getEnd(-30))
      link.target(getEnd(30))
      link.connector('curve', { sourceDirection: RIGHT, targetDirection: RIGHT })
    }
    link.attr('line', {
      stroke: color.line,
      strokeWidth: LINE_WIDTH,
      strokeDasharray: isDashed ? DASHES : 'none',
      targetMarker: { type: 'path', stroke: 'none', fill: color.line, d: LINE_ENDS[end] },
    })
    link.appendLabel(createLineLabel(label, color))
    return link
  }

  setSelected(isSelected: boolean) {
    this.attr('line/strokeWidth', isSelected ? SELECTED_LINE_WIDTH : LINE_WIDTH)
    this.prop(['labels', 0, 'attrs', 'labelBody', 'strokeOpacity'], isSelected ? 1 : 0.35)
  }
}

interface DottedLinkOptions {
  uid: string
  sourceId: string
  targetId: string
  color: EdgeColor
  label?: string
  hasSourceArrow?: boolean
  hasTargetArrow?: boolean
}

/** A line for something that is not a relation in a model: a chemical or protein link, or a near-miss. */
export class DottedLink extends shapes.standard.Link {
  override defaults() {
    return { ...super.defaults, type: 'noctua.DottedLink' }
  }

  static create({ uid, sourceId, targetId, color, label, ...arrows }: DottedLinkOptions) {
    const link = new DottedLink({
      id: uid,
      source: { id: sourceId },
      target: { id: targetId },
      z: -1,
    })
    const getMarker = (isShown = false) => ({
      type: 'path',
      stroke: 'none',
      fill: isShown ? color.line : 'none',
      d: LINE_ENDS.arrow,
    })
    link.attr('line', {
      stroke: color.line,
      strokeWidth: LINE_WIDTH,
      strokeDasharray: DOTS,
      strokeLinecap: 'round',
      sourceMarker: getMarker(arrows.hasSourceArrow),
      targetMarker: getMarker(arrows.hasTargetArrow),
    })
    if (label) link.appendLabel(createLineLabel(label, color))
    return link
  }

  setSelected(isSelected: boolean) {
    this.attr('line/strokeWidth', isSelected ? SELECTED_LINE_WIDTH : LINE_WIDTH)
  }
}
