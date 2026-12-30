import { dia, shapes } from '@joint/core'
import { splitName } from '@/features/gocam/services/names'
import { INK_COLOR, MUTED_COLOR, PLAIN_MOLECULE_COLOR, PLAIN_UNIT_COLOR } from './colors'
import type { UnitBoxOptions } from './shapes'
import {
  beadPosition,
  BOX_WIDTH,
  CellBox,
  ChemicalNode,
  countLines,
  createRows,
  DottedLink,
  farLabel,
  FONT_FAMILY,
  measure,
  NodeCellList,
  NodeCellMolecule,
  NodeLink,
  ROWS,
  rowGroup,
} from './shapes'

/** Narrow without all terms, so more of the graph fits. */
const WIDTH = 208
const MARGIN = 14
const LABEL_LINE = 18
const FUNCTION_LINE = 15
const CHIPS = 'chips'
const CHIP = { width: 19, height: 16, gap: 4 }
/** With more models than this, a box gives only their number. */
const MAX_CHIPS = 8

const centered = {
  x: 'calc(w/2)',
  fontFamily: FONT_FAMILY,
  fill: INK_COLOR,
  textAnchor: 'middle',
  textVerticalAnchor: 'middle',
}

/** The numbers of the models a box is in, in the middle of the row at `y`. */
const createChips = (chips: UnitBoxOptions['chips'], count: string, width: number, y: number) => {
  const copies = count.split(', ').find(part => part.startsWith('×')) ?? ''
  const text = chips.length > MAX_CHIPS ? count : copies
  const shown = chips.length > MAX_CHIPS ? [] : chips
  const textWidth = text ? measure(text, '500 11px') + CHIP.gap : 0
  const left = (width - shown.length * (CHIP.width + CHIP.gap) + CHIP.gap - textWidth) / 2
  return {
    count: { text, x: left + shown.length * (CHIP.width + CHIP.gap), y },
    ports: shown.map(({ number, color }, index): dia.Element.Port => ({
      group: CHIPS,
      args: { x: left + index * (CHIP.width + CHIP.gap), y: y - CHIP.height / 2 },
      attrs: { chip: { fill: color }, number: { text: String(number) } },
    })),
  }
}

/** The same for all but long names, so no box seems to matter more than another. */
const FAR_SIZE = { unit: 36, molecule: 25 }
const MIN_FAR_SIZE = 20

/**
 * The name shown when zoomed out, in one or two lines. Plain boxes are lower than the shapes of the cell
 * drawing.
 */
export const getPlainFarLabel = (
  label: string,
  width: number,
  height: number,
  maxSize = FAR_SIZE.molecule
) => {
  const { name } = splitName(label)
  const getWidth = (words: string) => measure(words, '700 10px') / 10
  // "L-glutamate(1-)" is hard to read from far away, "L-glutamate" is not.
  const isLong = getWidth(name) * MIN_FAR_SIZE > width * 0.88
  const text = isLong ? name.replace(/\(\d+[+-]\)$/, '') : name
  const longestWord = Math.max(...text.split(' ').map(getWidth))
  const inOneLine = Math.min(height * 0.7, (width * 0.88) / getWidth(text))
  const inTwoLines = Math.min(height * 0.38, (width * 0.88) / longestWord)
  return {
    text,
    // A name that doesn't fit is cut, because smaller letters say nothing.
    fontSize: Math.min(maxSize, Math.max(MIN_FAR_SIZE, inOneLine, inTwoLines)),
    textWrap: { width: '96%', height: '100%', maxLineCount: 2, ellipsis: true },
  }
}

/** A unit as a plain box: the enabler, the function or all terms, and the models that share it. */
export class UnitBox extends dia.Element {
  override defaults() {
    return {
      ...super.defaults,
      type: 'noctua.UnitBox',
      attrs: {
        root: { cursor: 'move' },
        body: { width: 'calc(w)', height: 'calc(h)', rx: 7, ry: 7, ...PLAIN_UNIT_COLOR },
        label: { ...centered, fontWeight: 700, fontSize: 14.5, lineHeight: LABEL_LINE },
        function: { ...centered, fontSize: 12, lineHeight: FUNCTION_LINE },
        count: { ...centered, textAnchor: 'start', fontSize: 11, fontWeight: 500 },
        farLabel,
      },
      ports: {
        groups: {
          [ROWS]: rowGroup,
          [CHIPS]: {
            position: beadPosition,
            markup: [
              { tagName: 'rect', selector: 'chip' },
              { tagName: 'text', selector: 'number' },
            ],
            attrs: {
              chip: { width: CHIP.width, height: CHIP.height, rx: 4, ry: 4 },
              number: {
                x: CHIP.width / 2,
                y: CHIP.height / 2,
                fontFamily: FONT_FAMILY,
                fontSize: 11,
                fontWeight: 700,
                fill: 'white',
                textAnchor: 'middle',
                textVerticalAnchor: 'middle',
              },
            },
          },
        },
        items: [],
      },
    }
  }

  override preinitialize() {
    this.markup = [
      { tagName: 'rect', selector: 'body' },
      { tagName: 'text', selector: 'label' },
      { tagName: 'text', selector: 'function' },
      { tagName: 'text', selector: 'count' },
      { tagName: 'text', selector: 'farLabel' },
    ]
  }

  static create({ uid, label, rows, count, chips }: UnitBoxOptions, showsTerms: boolean): UnitBox {
    const box = new UnitBox({ id: uid })
    const width = showsTerms ? BOX_WIDTH : WIDTH
    const textWidth = width - 2 * MARGIN
    const { name, code } = splitName(label)
    const labelHeight = countLines(label, textWidth, '700 14.5px') * LABEL_LINE
    box.attr({
      label: {
        text: label,
        y: 10 + labelHeight / 2,
        textWrap: { width: textWidth, maxLineCount: 2, ellipsis: true },
        annotations: code
          ? [
              {
                start: name.length,
                end: label.length,
                attrs: { 'font-weight': 400, 'font-size': 11.5, fill: MUTED_COLOR },
              },
            ]
          : [],
      },
    })

    let bottom = 12 + labelHeight
    let ports: dia.Element.Port[] = []
    if (showsTerms) ({ ports, bottom } = createRows(rows, bottom))
    else {
      // The rows without a relation are the functions.
      const text = rows.flatMap(({ relation, term }) => (relation ? [] : [term])).join(', ')
      const height = countLines(text, textWidth, '400 12px') * FUNCTION_LINE
      box.attr('function', {
        text,
        y: bottom + height / 2,
        textWrap: { width: textWidth, maxLineCount: 2, ellipsis: true },
      })
      bottom += height
    }
    if (chips.length > 1 || count) {
      const row = createChips(chips.length > 1 ? chips : [], count, width, bottom + 14)
      box.attr('count', row.count)
      ports = ports.concat(row.ports)
      bottom += 21
    }
    box.addPorts(ports)
    box.resize(width, bottom + 11)
    box.attr('farLabel', getPlainFarLabel(label, width, bottom + 11, FAR_SIZE.unit))
    return box
  }
}

/** A molecule as a small box, with where it is. */
export class MoleculeBox extends dia.Element {
  override defaults() {
    return {
      ...super.defaults,
      type: 'noctua.MoleculeBox',
      attrs: {
        root: { cursor: 'move' },
        body: { width: 'calc(w)', height: 'calc(h)', rx: 7, ry: 7, ...PLAIN_MOLECULE_COLOR },
        label: { ...centered, fontWeight: 600, fontSize: 12, lineHeight: FUNCTION_LINE },
        place: { ...centered, fontSize: 11, lineHeight: 13, fill: MUTED_COLOR },
        farLabel,
      },
    }
  }

  override preinitialize() {
    this.markup = [
      { tagName: 'rect', selector: 'body' },
      { tagName: 'text', selector: 'label' },
      { tagName: 'text', selector: 'place' },
      { tagName: 'text', selector: 'farLabel' },
    ]
  }

  static create(uid: string, name: string, location: string, count: string) {
    const width = 156
    const textWidth = width - 20
    const box = new MoleculeBox({ id: uid })
    const place = [location, count].filter(Boolean).join(', ')
    const labelHeight = countLines(name, textWidth, '600 12px') * FUNCTION_LINE
    const placeHeight = place ? countLines(place, textWidth, '400 11px') * 13 : 0
    const textWrap = { width: textWidth, maxLineCount: 2, ellipsis: true }
    box.attr({
      label: { text: name, y: 8 + labelHeight / 2, textWrap },
      place: { text: place, y: 9 + labelHeight + placeHeight / 2, textWrap },
    })
    const height = labelHeight + placeHeight + 17
    box.resize(width, height)
    box.attr('farLabel', getPlainFarLabel(name, width, height))
    return box
  }
}

/** Shapes by type name, for the graph and the paper. */
export const cellNamespace = {
  ...shapes,
  noctua: {
    NodeCellList,
    NodeCellMolecule,
    UnitBox,
    MoleculeBox,
    ChemicalNode,
    CellBox,
    NodeLink,
    DottedLink,
  },
}
