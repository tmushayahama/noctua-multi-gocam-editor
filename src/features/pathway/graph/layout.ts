import type { dia, g } from '@joint/core'
import * as dagre from 'dagre'
import { BOX_PADDING, BOX_TITLE_HEIGHT } from './shapes'

/** Something to place: a unit or molecule, or a box with things inside. */
export interface LayoutNode {
  element: dia.Element
  children?: LayoutNode[]
  /** The title above what is inside, and how wide a box is at least. */
  frame?: { titleHeight: number; minWidth: number }
}

const DEFAULT_FRAME = { titleHeight: BOX_TITLE_HEIGHT, minWidth: 0 }
const COLUMN_GAP = 100
const ROW_GAP = 120
const MAX_ROW_WIDTH = 6000
/** How many things without an arrow between them stand next to each other in a column. */
const LOOSE_PER_ROW = 3

interface Arrangement {
  width: number
  height: number
  place: (x: number, y: number) => void
}

/**
 * Arrange from the inside out: what is in a box decides its size, then the boxes are arranged.
 * Things without a link all stand next to each other, unless `loosePerRow` puts them in rows.
 */
function arrangeLevel(nodes: LayoutNode[], links: dia.Link[], loosePerRow = Infinity): Arrangement {
  if (nodes.length === 0) return { width: 0, height: 0, place: () => {} }

  // The node of this level that each element is, or is inside of.
  const ownerIds = new Map<dia.Cell.ID, string>()
  const setOwner = (node: LayoutNode, ownerId: string) => {
    ownerIds.set(node.element.id, ownerId)
    node.children?.forEach(child => setOwner(child, ownerId))
  }

  const layout = new dagre.graphlib.Graph()
  layout.setGraph({ rankdir: 'TB', ranksep: 60, nodesep: 40 })
  layout.setDefaultEdgeLabel(() => ({}))
  const contents = nodes.map(node => {
    const content = node.children && arrangeLevel(node.children, links, loosePerRow)
    const { titleHeight, minWidth } = node.frame ?? DEFAULT_FRAME
    const size = content
      ? {
          width: Math.max(content.width, minWidth) + 2 * BOX_PADDING,
          height: content.height + titleHeight + BOX_PADDING,
        }
      : { ...node.element.size() }
    const id = String(node.element.id)
    layout.setNode(id, size)
    setOwner(node, id)
    return content
  })
  const linkedIds = new Set<string>()
  for (const link of links) {
    const source = ownerIds.get(link.source().id!)
    const target = ownerIds.get(link.target().id!)
    if (!source || !target || source === target) continue
    layout.setEdge(source, target)
    linkedIds.add(source).add(target)
  }
  const loose = layout.nodes().filter(id => !linkedIds.has(id))
  loose.slice(loosePerRow).forEach((id, index) => layout.setEdge(loose[index], id))
  dagre.layout(layout)

  return {
    width: layout.graph().width ?? 0,
    height: layout.graph().height ?? 0,
    place: (left, top) =>
      nodes.forEach(({ element, frame = DEFAULT_FRAME }, index) => {
        const { x, y, width, height } = layout.node(String(element.id))
        const position = { x: left + x - width / 2, y: top + y - height / 2 }
        element.position(position.x, position.y)
        const content = contents[index]
        if (!content) return
        element.resize(width, height)
        content.place(position.x + (width - content.width) / 2, position.y + frame.titleHeight)
      }),
  }
}

/** Place everything from top to bottom, following the links. */
export const arrange = (nodes: LayoutNode[], links: dia.Link[]) =>
  arrangeLevel(nodes, links).place(0, 0)

/** Place columns next to each other, in as many rows as they need. */
export function arrangeColumns(columns: LayoutNode[][], links: dia.Link[]) {
  const rows: Arrangement[][] = [[]]
  let rowWidth = 0
  for (const nodes of columns.filter(({ length }) => length > 0)) {
    const column = arrangeLevel(nodes, links, LOOSE_PER_ROW)
    if (rowWidth > 0 && rowWidth + column.width > MAX_ROW_WIDTH) {
      rows.push([])
      rowWidth = 0
    }
    rows.at(-1)!.push(column)
    rowWidth += column.width + COLUMN_GAP
  }

  let top = 0
  for (const row of rows) {
    const rowHeight = Math.max(0, ...row.map(({ height }) => height))
    let left = 0
    for (const { width, height, place } of row) {
      place(left, top + (rowHeight - height) / 2)
      left += width + COLUMN_GAP
    }
    top += rowHeight + ROW_GAP
  }
}

const flatten = ({ element, children = [] }: LayoutNode): dia.Element[] => [
  element,
  ...children.flatMap(flatten),
]

/** Move something with all that is inside. */
const moveTo = (node: LayoutNode, left: number, top: number) => {
  const { x, y } = node.element.position()
  for (const element of flatten(node)) element.translate(left - x, top - y)
}

/**
 * Put back what had a position, make boxes fit around it again, and place what is new below it.
 * Gives whether anything had one.
 */
export function keepPositions(nodes: LayoutNode[], positions: Map<string, dia.Point>): boolean {
  const added: LayoutNode[] = []
  let area: g.Rect | null = null
  for (const node of nodes) {
    const { element, children, frame = DEFAULT_FRAME } = node
    const position = positions.get(String(element.id))
    if (children && keepPositions(children, positions)) {
      const inner = children
        .map(child => child.element.getBBox())
        .reduce((all, box) => all.union(box))
      const width = Math.max(inner.width, frame.minWidth) + 2 * BOX_PADDING
      element.position(inner.x - (width - inner.width) / 2, inner.y - frame.titleHeight)
      element.resize(width, inner.height + frame.titleHeight + BOX_PADDING)
    } else if (position) {
      moveTo(node, position.x, position.y)
    } else {
      added.push(node)
      continue
    }
    area = area ? area.union(element.getBBox()) : element.getBBox()
  }
  if (!area) return false

  let left = area.x
  for (const node of added) {
    moveTo(node, left, area.y + area.height + 60)
    left += node.element.size().width + 40
  }
  return true
}
