import type { dia, g } from '@joint/core'
import * as dagre from 'dagre'
import { BOX_PADDING, BOX_TITLE_HEIGHT } from './shapes'

/** Something to place: a unit or molecule, or a box with things inside. */
export interface LayoutNode {
  element: dia.Element
  children?: LayoutNode[]
}

interface Arrangement {
  width: number
  height: number
  place: (x: number, y: number) => void
}

/** Arrange from the inside out: what is in a box decides its size, then the boxes are arranged. */
function arrangeLevel(nodes: LayoutNode[], links: dia.Link[]): Arrangement {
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
    const content = node.children && arrangeLevel(node.children, links)
    const size = content
      ? {
          width: content.width + 2 * BOX_PADDING,
          height: content.height + BOX_TITLE_HEIGHT + BOX_PADDING,
        }
      : { ...node.element.size() }
    const id = String(node.element.id)
    layout.setNode(id, size)
    setOwner(node, id)
    return content
  })
  for (const link of links) {
    const source = ownerIds.get(link.source().id!)
    const target = ownerIds.get(link.target().id!)
    if (source && target && source !== target) layout.setEdge(source, target)
  }
  dagre.layout(layout)

  return {
    width: layout.graph().width ?? 0,
    height: layout.graph().height ?? 0,
    place: (left, top) =>
      nodes.forEach(({ element }, index) => {
        const { x, y, width, height } = layout.node(String(element.id))
        const position = { x: left + x - width / 2, y: top + y - height / 2 }
        element.position(position.x, position.y)
        const content = contents[index]
        if (!content) return
        element.resize(width, height)
        content.place(position.x + BOX_PADDING, position.y + BOX_TITLE_HEIGHT)
      }),
  }
}

/** Place everything from top to bottom, following the links. */
export const arrange = (nodes: LayoutNode[], links: dia.Link[]) =>
  arrangeLevel(nodes, links).place(0, 0)

const flatten = ({ element, children = [] }: LayoutNode): dia.Element[] => [
  element,
  ...children.flatMap(flatten),
]

/**
 * Put back what had a position, make boxes fit around it again, and place what is new below it.
 * Gives whether anything had one.
 */
export function keepPositions(nodes: LayoutNode[], positions: Map<string, dia.Point>): boolean {
  const added: LayoutNode[] = []
  let area: g.Rect | null = null
  for (const node of nodes) {
    const { element, children } = node
    const position = positions.get(String(element.id))
    if (children && keepPositions(children, positions)) {
      const inner = children
        .map(child => child.element.getBBox())
        .reduce((all, box) => all.union(box))
      element.position(inner.x - BOX_PADDING, inner.y - BOX_TITLE_HEIGHT)
      element.resize(inner.width + 2 * BOX_PADDING, inner.height + BOX_TITLE_HEIGHT + BOX_PADDING)
    } else if (position) {
      element.position(position.x, position.y)
    } else {
      added.push(node)
      continue
    }
    area = area ? area.union(element.getBBox()) : element.getBBox()
  }
  if (!area) return false

  let left = area.x
  for (const node of added) {
    const { x, y, width } = node.element.getBBox()
    for (const element of flatten(node)) {
      element.translate(left - x, area.y + area.height + 60 - y)
    }
    left += width + 40
  }
  return true
}
