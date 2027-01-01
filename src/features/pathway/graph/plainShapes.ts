import { dia, shapes } from '@joint/core'
import type { BoxRow } from '@/features/gocam/services/joinServices'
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
  rowMarkup,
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

/** The enabler, with its species in smaller letters, in the middle of `height` from the top. */
const getNameAttrs = (label: string, textWidth: number, height: number) => {
  const { name, code } = splitName(label)
  return {
    text: label,
    y: 10 + height / 2,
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
  }
}

/** The rows without a relation are the functions. */
const getFunctions = (rows: BoxRow[]) =>
  rows.flatMap(({ relation, term }) => (relation ? [] : [term])).join(', ')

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
    const labelHeight = countLines(label, textWidth, '700 14.5px') * LABEL_LINE
    box.attr('label', getNameAttrs(label, textWidth, labelHeight))

    let bottom = 12 + labelHeight
    let ports: dia.Element.Port[] = []
    if (showsTerms) ({ ports, bottom } = createRows(rows, bottom))
    else {
      const text = getFunctions(rows)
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

const CARD_WIDTH = 232
const SHEET_MARGIN = 8
/** The terms of a card are this small, so that all of them fit in a box that is not much larger. */
const DETAIL_SCALE = 0.66
const DETAILS = 'details'
const DETAIL_SIZES = {
  width: (CARD_WIDTH - 2 * SHEET_MARGIN) / DETAIL_SCALE,
  margin: 12,
  termLeft: 98,
}
const SUMMARY_LINE = 18
const CARD_FAR_SIZE = 46
const CARD_NAME = { fontSize: 18, lineHeight: 21 }

/**
 * A unit that says more the closer it is, in a box that keeps its size: from far away its name, then its
 * function too, and up close every term in small letters in place of the function.
 */
export class CardBox extends UnitBox {
  override defaults() {
    const { attrs, ports, ...defaults } = super.defaults()
    return {
      ...defaults,
      type: 'noctua.CardBox',
      attrs: {
        ...attrs,
        label: { ...attrs.label, ...CARD_NAME },
        summary: { ...centered, fontSize: 15, lineHeight: SUMMARY_LINE },
        nearSheet: {
          x: SHEET_MARGIN,
          width: `calc(w-${2 * SHEET_MARGIN})`,
          rx: 5,
          ry: 5,
          fill: 'white',
        },
      },
      ports: {
        ...ports,
        groups: {
          ...ports.groups,
          [DETAILS]: {
            position: rowGroup.position,
            markup: [{ tagName: 'g', selector: 'nearRow', children: rowMarkup }],
            attrs: {
              ...rowGroup.attrs,
              nearRow: { transform: `translate(${SHEET_MARGIN} 0) scale(${DETAIL_SCALE})` },
            },
          },
        },
      },
    }
  }

  override preinitialize() {
    this.markup = [
      { tagName: 'rect', selector: 'body' },
      { tagName: 'text', selector: 'label' },
      { tagName: 'text', selector: 'summary' },
      { tagName: 'rect', selector: 'nearSheet' },
      { tagName: 'text', selector: 'count' },
      { tagName: 'text', selector: 'farLabel' },
    ]
  }

  static createCard({ uid, label, rows, count, chips }: UnitBoxOptions): CardBox {
    const card = new CardBox({ id: uid })
    const textWidth = CARD_WIDTH - 2 * MARGIN
    const labelHeight =
      countLines(label, textWidth, `700 ${CARD_NAME.fontSize}px`) * CARD_NAME.lineHeight
    const top = 14 + labelHeight
    const details = createRows(rows, 0, DETAIL_SIZES)
    const sheetHeight = Math.max(2 * SUMMARY_LINE, details.bottom * DETAIL_SCALE) + 6
    const rowsTop = top + (sheetHeight - details.bottom * DETAIL_SCALE) / 2
    card.attr({
      label: getNameAttrs(label, textWidth, labelHeight),
      summary: {
        text: getFunctions(rows),
        y: top + sheetHeight / 2,
        textWrap: { width: textWidth, height: sheetHeight, maxLineCount: 3, ellipsis: true },
      },
      nearSheet: { y: top, height: sheetHeight },
    })
    card.addPorts(
      details.ports.map(port => ({
        ...port,
        group: DETAILS,
        args: { y: rowsTop + port.args.y * DETAIL_SCALE },
      }))
    )
    let bottom = top + sheetHeight
    if (chips.length > 1 || count) {
      const row = createChips(chips.length > 1 ? chips : [], count, CARD_WIDTH, bottom + 15)
      card.attr('count', row.count)
      card.addPorts(row.ports)
      bottom += 20
    }
    card.resize(CARD_WIDTH, bottom + 10)
    card.attr('farLabel', getPlainFarLabel(label, CARD_WIDTH, bottom + 10, CARD_FAR_SIZE))
    return card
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
    CardBox,
    MoleculeBox,
    ChemicalNode,
    CellBox,
    NodeLink,
    DottedLink,
  },
}
