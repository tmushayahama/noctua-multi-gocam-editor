import { connectors, dia, g, shapes } from '@joint/core'
import type { BoxRow, JoinedEdge } from '@/features/gocam/services/joinServices'
import { getEdgeColor, MOLECULE_COLOR, UNIT_COLOR } from './colors'

// The look of the unit box and the arrow comes from the Visual Pathway Editor.

const FONT_FAMILY = 'sans-serif'
const BOX_WIDTH = 200
const HEADER_HEIGHT = 32
const ROW_HEIGHT = 35
const FOOTER_HEIGHT = 22
const MOLECULE_SIZE = 120
const ROWS = 'rows'

/** Around the contents of a cell or organelle box. */
export const BOX_PADDING = 24
export const BOX_TITLE_HEIGHT = 64

/**
 * The name in large letters, shown instead of the other text when zoomed out. Short names get the
 * largest letters that fit.
 */
const getFarLabelAttrs = (label: string, width: number) => {
  // Noctua ends gene names with a species code, as in "GNB5 Hsap".
  const text = label.replace(/ [A-Z][a-z]{3}$/, '')
  const longestWord = Math.max(...text.split(' ').map(word => word.length))
  const fontSize = Math.min(56, Math.max(26, width / (longestWord * 0.75)))
  return { text, fontSize }
}

const farLabel = {
  x: 'calc(w/2)',
  y: 'calc(h/2)',
  fontFamily: FONT_FAMILY,
  fontWeight: 600,
  fill: 'black',
  textAnchor: 'middle',
  textVerticalAnchor: 'middle',
  textWrap: { width: '92%', height: '92%', ellipsis: true },
}

/** Rows sit under the header, in order. */
const rowPosition = (ports: dia.Element.Port[]) =>
  ports.map((_port, index) => new g.Point(0, HEADER_HEIGHT + index * ROW_HEIGHT))

const rowText = {
  y: ROW_HEIGHT / 2,
  fontFamily: FONT_FAMILY,
  fill: 'black',
  textAnchor: 'start',
  textVerticalAnchor: 'middle',
}

/** A unit: the enabler as heading, a row per term, and how many it stands for at the bottom. */
export class NodeCellList extends dia.Element {
  override defaults() {
    return {
      ...super.defaults,
      type: 'noctua.NodeCellList',
      size: { width: BOX_WIDTH, height: HEADER_HEIGHT },
      attrs: {
        root: { cursor: 'move' },
        body: { width: 'calc(w)', height: 'calc(h)', fill: UNIT_COLOR },
        label: {
          x: 8,
          y: HEADER_HEIGHT / 2,
          fontFamily: FONT_FAMILY,
          fontWeight: 600,
          fontSize: 12,
          fill: 'black',
          textVerticalAnchor: 'middle',
          textWrap: { width: BOX_WIDTH - 16, maxLineCount: 1, ellipsis: true },
        },
        count: {
          x: 'calc(w-8)',
          y: `calc(h-${FOOTER_HEIGHT / 2})`,
          fontFamily: FONT_FAMILY,
          fontWeight: 600,
          fontSize: 12,
          fill: 'black',
          textAnchor: 'end',
          textVerticalAnchor: 'middle',
        },
        farLabel,
      },
      ports: {
        groups: {
          [ROWS]: {
            position: rowPosition,
            size: { width: BOX_WIDTH, height: ROW_HEIGHT },
            markup: [
              { tagName: 'rect', selector: 'rowBody' },
              { tagName: 'text', selector: 'relation' },
              { tagName: 'text', selector: 'term' },
            ],
            attrs: {
              rowBody: {
                width: 'calc(w)',
                height: 'calc(h)',
                fill: 'transparent',
                stroke: 'white',
                strokeWidth: 1,
              },
              relation: {
                ...rowText,
                x: 8,
                fontSize: 9,
                textWrap: { width: 50, maxLineCount: 2, ellipsis: true },
              },
              term: { ...rowText, fontSize: 12 },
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
      { tagName: 'text', selector: 'count' },
      { tagName: 'text', selector: 'farLabel' },
    ]
  }

  static create(uid: string, label: string, rows: BoxRow[], count: string): NodeCellList {
    const box = new NodeCellList({ id: uid })
    box.attr('label/text', label)
    box.attr('farLabel', getFarLabelAttrs(label, BOX_WIDTH))
    box.attr('count/text', count)
    box.addPorts(
      rows.map(({ relation, term }) => {
        const x = relation ? 60 : 8
        const textWrap = { width: BOX_WIDTH - x - 8, maxLineCount: 2, ellipsis: true }
        return {
          group: ROWS,
          attrs: { relation: { text: relation }, term: { text: term, x, textWrap } },
        }
      })
    )
    box.resize(BOX_WIDTH, HEADER_HEIGHT + rows.length * ROW_HEIGHT + FOOTER_HEIGHT)
    return box
  }
}

/** A small molecule. */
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
        label: {
          x: 'calc(w/2)',
          y: 'calc(h/2)',
          fontFamily: FONT_FAMILY,
          fontSize: 12,
          fill: '#333333',
          textAnchor: 'middle',
          textVerticalAnchor: 'middle',
          textWrap: { width: '85%', height: '80%', ellipsis: true },
        },
        farLabel,
      },
    }
  }

  override preinitialize() {
    this.markup = [
      { tagName: 'circle', selector: 'body' },
      { tagName: 'text', selector: 'label' },
      { tagName: 'text', selector: 'farLabel' },
    ]
  }

  static create(uid: string, name: string, details: string[], count: string) {
    const molecule = new NodeCellMolecule({ id: uid })
    const lines = [name, ...details, count].filter(Boolean)
    molecule.attr('label/text', lines.join('\n'))
    molecule.attr('farLabel', getFarLabelAttrs(name, MOLECULE_SIZE))
    return molecule
  }
}

/** A cell type, or an organelle inside one. Units and molecules can be dragged in and out. */
export class CellBox extends dia.Element {
  override defaults() {
    return {
      ...super.defaults,
      type: 'noctua.CellBox',
      attrs: {
        root: { cursor: 'move' },
        body: { width: 'calc(w)', height: 'calc(h)', rx: 12, ry: 12, stroke: '#9e9e9e' },
        label: {
          x: BOX_PADDING,
          y: BOX_TITLE_HEIGHT / 2,
          fontFamily: FONT_FAMILY,
          fontWeight: 600,
          fill: '#424242',
          textVerticalAnchor: 'middle',
          textWrap: { width: `calc(w-${2 * BOX_PADDING})`, maxLineCount: 1, ellipsis: true },
        },
      },
    }
  }

  override preinitialize() {
    this.markup = [
      { tagName: 'rect', selector: 'body' },
      { tagName: 'text', selector: 'label' },
    ]
  }

  static create(label: string, kind: 'cell' | 'organelle'): CellBox {
    // Below the arrows, with organelles above the cell they are in.
    const box = new CellBox({ z: kind === 'cell' ? -3 : -2 })
    box.attr('label', { text: label, fontSize: kind === 'cell' ? 40 : 22 })
    box.attr('body/fill', kind === 'cell' ? '#eef4fb' : '#fffdf3')
    return box
  }
}

/** A relation, colored by its effect. */
export class NodeLink extends shapes.standard.Link {
  override defaults() {
    return { ...super.defaults, type: 'noctua.NodeLink' }
  }

  static create({ uid, id }: JoinedEdge, label: string, sourceId: string, targetId: string) {
    const { line, text } = getEdgeColor(id)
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
      stroke: line,
      strokeWidth: 1,
      targetMarker: { type: 'path', stroke: line, fill: line, d: 'M 10 -5 0 0 10 5 Z' },
    })
    link.appendLabel({
      markup: [
        { tagName: 'rect', selector: 'labelBody' },
        { tagName: 'text', selector: 'labelText' },
      ],
      attrs: {
        labelText: {
          text: label,
          fill: text,
          fontFamily: FONT_FAMILY,
          fontSize: 8,
          textAnchor: 'middle',
          textVerticalAnchor: 'middle',
        },
        labelBody: {
          ref: 'labelText',
          x: 'calc(x-5)',
          y: 'calc(y-5)',
          width: 'calc(w+10)',
          height: 'calc(h+10)',
          fill: 'white',
          stroke: line,
          strokeWidth: 1,
          rx: 5,
          ry: 5,
        },
      },
    })
    return link
  }

  setSelected(isSelected: boolean) {
    const width = isSelected ? 3 : 1
    this.attr('line/strokeWidth', width)
    this.prop(['labels', 0, 'attrs', 'labelBody', 'strokeWidth'], width)
  }
}

/** Shapes by type name, for the graph and the paper. */
export const cellNamespace = {
  ...shapes,
  noctua: { NodeCellList, NodeCellMolecule, CellBox, NodeLink },
}
