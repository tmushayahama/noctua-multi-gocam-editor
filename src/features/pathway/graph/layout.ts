import type { dia, g } from '@joint/core'
import * as dagre from 'dagre'
import type { Frame } from './shapes'

/** Something to place: a unit or molecule, or a box with things inside and a frame around them. */
export interface LayoutNode {
  element: dia.Element
  children?: LayoutNode[]
  frame?: Frame
  /** Stands in a column at the side, next to what it is linked to. */
  isAside?: boolean
}

const NO_FRAME: Frame = { titleHeight: 0, padding: 0, minWidth: 0 }
const COLUMN_GAP = 100
const ROW_GAP = 120
/** Width to height of the free part of a usual page. */
const PAGE_RATIO = 1.3
/** This many models are always next to each other, with what they share between them. */
const MAX_IN_ONE_ROW = 3
/** How many things without an arrow between them stand next to each other in a column. */
const LOOSE_PER_ROW = 3

const sum = (numbers: number[]) => numbers.reduce((total, number) => total + number, 0)

interface Arrangement {
  width: number
  height: number
  place: (x: number, y: number) => void
}

const ASIDE_GAP = 70
const ASIDE_ROW_GAP = 16
/** A side column may be this high, also when there is less next to it. */
const MIN_ASIDE_HEIGHT = 640

/** The main things as usual, with the others in columns on their right. This keeps a box narrow. */
function arrangeWithAside(
  nodes: LayoutNode[],
  links: dia.Link[],
  loosePerRow: number
): Arrangement {
  const main = arrangeLevel(
    nodes.filter(({ isAside }) => !isAside),
    links,
    loosePerRow
  )
  // Places them for now, to know what is next to what.
  main.place(0, 0)
  const centers = new Map(
    nodes.flatMap(({ element, isAside }) =>
      isAside ? [] : [[element.id, element.getBBox().center().y]]
    )
  )
  const getTarget = ({ element }: LayoutNode) => {
    const heights = links.flatMap(link => {
      const ends = [link.source().id!, link.target().id!]
      return ends.includes(element.id) ? ends.flatMap(id => centers.get(id) ?? []) : []
    })
    return heights.length > 0 ? sum(heights) / heights.length : Infinity
  }
  const asides = nodes
    .filter(({ isAside }) => isAside)
    .map(node => ({ element: node.element, target: getTarget(node), ...node.element.size() }))
    .sort((a, b) => a.target - b.target)
  const columnWidth = Math.max(...asides.map(({ width }) => width))
  const maxHeight = Math.max(main.height, MIN_ASIDE_HEIGHT)
  const totalHeight = sum(asides.map(({ height }) => height + ASIDE_ROW_GAP))
  const isSingle = totalHeight <= maxHeight

  let [left, bottom, height] = [main.width + ASIDE_GAP, 0, main.height]
  const places = asides.map(({ element, target, ...size }) => {
    if (!isSingle && bottom > 0 && bottom + size.height > maxHeight) {
      left += columnWidth + ASIDE_ROW_GAP * 2
      bottom = 0
    }
    // Next to what it is linked to, when there is room.
    const wanted = isSingle && target !== Infinity ? target - size.height / 2 : bottom
    const top = Math.max(bottom, wanted)
    bottom = top + size.height + ASIDE_ROW_GAP
    height = Math.max(height, top + size.height)
    return { element, left: left + (columnWidth - size.width) / 2, top }
  })
  return {
    width: left + columnWidth,
    height,
    place: (x, y) => {
      main.place(x, y)
      for (const { element, left, top } of places) element.position(x + left, y + top)
    },
  }
}

/**
 * Arrange from the inside out: what is in a box decides its size, then the boxes are arranged.
 * Things without a link all stand next to each other, unless `loosePerRow` puts them in rows.
 */
function arrangeLevel(
  nodes: LayoutNode[],
  links: dia.Link[],
  loosePerRow = Infinity,
  rankdir: 'TB' | 'LR' = 'TB'
): Arrangement {
  if (nodes.length === 0) return { width: 0, height: 0, place: () => {} }
  if (nodes.some(({ isAside }) => isAside) && nodes.some(({ isAside }) => !isAside)) {
    return arrangeWithAside(nodes, links, loosePerRow)
  }

  // The node of this level that each element is, or is inside of.
  const ownerIds = new Map<dia.Cell.ID, string>()
  const setOwner = (node: LayoutNode, ownerId: string) => {
    ownerIds.set(node.element.id, ownerId)
    node.children?.forEach(child => setOwner(child, ownerId))
  }

  const layout = new dagre.graphlib.Graph()
  layout.setGraph({ rankdir, ranksep: 60, nodesep: 40 })
  layout.setDefaultEdgeLabel(() => ({}))
  const contents = nodes.map(node => {
    const content = node.children && arrangeLevel(node.children, links, loosePerRow)
    const { titleHeight, padding, minWidth } = node.frame ?? NO_FRAME
    const size = content
      ? {
          width: Math.max(content.width, minWidth) + 2 * padding,
          height: content.height + titleHeight + padding,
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
      nodes.forEach(({ element, frame = NO_FRAME }, index) => {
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

/** What follows each other from left to right, in columns. */
function getColumns(nodes: LayoutNode[], links: dia.Link[]) {
  arrangeLevel(nodes, links, Infinity, 'LR').place(0, 0)
  const getCenter = ({ element }: LayoutNode) => element.getBBox().center()
  const columns = Map.groupBy(nodes, node => Math.round(getCenter(node).x))
  return [...columns.entries()]
    .toSorted(([a], [b]) => a - b)
    .map(([, column]) => column.toSorted((a, b) => getCenter(a).y - getCenter(b).y))
}

/**
 * Place everything from top to bottom, following the links. Boxes with things inside follow each other in
 * rows, or they would make one long strip.
 */
export function arrange(nodes: LayoutNode[], links: dia.Link[]) {
  if (!nodes.some(({ children }) => children)) return arrangeLevel(nodes, links).place(0, 0)
  const groups = getColumns(nodes, links).map(column => [column])
  arrangeColumns(groups, links, 1)
}

/**
 * Place groups of columns next to each other, in the number of rows that fills the page best. Every second row
 * goes from right to left, so what follows each other stays close.
 */
export function arrangeColumns(
  groups: LayoutNode[][][],
  links: dia.Link[],
  loosePerRow = LOOSE_PER_ROW
) {
  const arranged = groups.map(columns =>
    columns.filter(({ length }) => length > 0).map(nodes => arrangeLevel(nodes, links, loosePerRow))
  )
  const getWidth = (columns: Arrangement[]) => sum(columns.map(({ width }) => width + COLUMN_GAP))
  const getHeight = (columns: Arrangement[]) => Math.max(0, ...columns.map(({ height }) => height))
  const totalWidth = sum(arranged.map(getWidth))

  const splitInRows = (count: number) => {
    const rows: Arrangement[][] = [[]]
    for (const columns of arranged) {
      const middle = getWidth(rows.at(-1)!) + getWidth(columns) / 2
      if (middle > totalWidth / count && rows.length < count) rows.push([])
      rows.at(-1)!.push(...columns)
    }
    const width = Math.max(...rows.map(getWidth))
    const height = sum(rows.map(row => getHeight(row) + ROW_GAP))
    return { rows, width, scale: Math.min(PAGE_RATIO / width, 1 / height) }
  }
  const { rows, width: pageWidth } = Array.from(
    { length: groups.length > MAX_IN_ONE_ROW ? groups.length : 1 },
    (_, index) => splitInRows(index + 1)
  ).reduce((best, other) => (other.scale > best.scale ? other : best))

  let top = 0
  rows.forEach((row, index) => {
    const rowHeight = getHeight(row)
    let left = 0
    for (const { width, height, place } of row) {
      const isBackwards = index % 2 === 1
      place(isBackwards ? pageWidth - left - width : left, top + (rowHeight - height) / 2)
      left += width + COLUMN_GAP
    }
    top += rowHeight + ROW_GAP
  })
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
    const { element, children, frame = NO_FRAME } = node
    const position = positions.get(String(element.id))
    if (children && keepPositions(children, positions)) {
      const inner = children
        .map(child => child.element.getBBox())
        .reduce((all, box) => all.union(box))
      const width = Math.max(inner.width, frame.minWidth) + 2 * frame.padding
      element.position(inner.x - (width - inner.width) / 2, inner.y - frame.titleHeight)
      element.resize(width, inner.height + frame.titleHeight + frame.padding)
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
