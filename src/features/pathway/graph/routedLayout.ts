import type { dia } from '@joint/core'
import { g } from '@joint/core'
import type { ELK, ElkExtendedEdge, ElkNode, LayoutOptions } from 'elkjs/lib/elk-api'
import type { LayoutNode } from './layout'

/** With more boxes than this it takes seconds, and lines around so many boxes are hard to follow. */
const MAX_BOXES = 130

/** From top to bottom, with every line around the boxes instead of through them. */
const OPTIONS: LayoutOptions = {
  algorithm: 'layered',
  'elk.direction': 'DOWN',
  'elk.hierarchyHandling': 'INCLUDE_CHILDREN',
  'elk.edgeRouting': 'ORTHOGONAL',
  'elk.json.shapeCoords': 'ROOT',
  'elk.json.edgeCoords': 'ROOT',
  'elk.aspectRatio': '1.3',
  'elk.spacing.nodeNode': '28',
  'elk.spacing.edgeNode': '18',
  'elk.spacing.edgeEdge': '10',
  'elk.spacing.componentComponent': '60',
  'elk.layered.spacing.nodeNodeBetweenLayers': '50',
  'elk.layered.spacing.edgeNodeBetweenLayers': '20',
  'elk.layered.spacing.edgeEdgeBetweenLayers': '10',
  'elk.layered.nodePlacement.strategy': 'NETWORK_SIMPLEX',
}

/** Where a line leaves or enters a box: a side, and how far from its middle. */
export interface LineEndPlace {
  side: 'top' | 'bottom' | 'left' | 'right'
  offset: number
}

export interface Route {
  source: LineEndPlace
  target: LineEndPlace
  /** From one end to the other, with the corners between them. */
  points: dia.Point[]
}

interface Area extends dia.Point {
  width: number
  height: number
}

export interface RoutedLayout {
  areas: Map<string, Area>
  routes: Map<string, Route>
}

/** A usual graph takes less than a second. */
const MAX_WAIT = 10_000

let elk: Promise<ELK> | null = null
/** Is rejected when the worker breaks. ELK itself would wait forever. */
let broken: Promise<never>

/** In a worker, so the page goes on meanwhile. Call it early, because it takes a second to load. */
export const loadElk = () => {
  elk ??= Promise.all([
    import('elkjs/lib/elk-api'),
    import('elkjs/lib/elk-worker.min.js?url'),
  ]).then(([{ default: Elk }, { default: url }]) => {
    const worker = new Worker(url)
    broken = new Promise((_resolve, reject) => {
      worker.addEventListener('error', () => reject(new Error('The layout worker stopped.')))
    })
    // It can break while nothing waits for it.
    broken.catch(() => {})
    return new Elk({ workerFactory: () => worker })
  })
  return elk
}

const runElk = async (graph: ElkNode) => {
  const loaded = await loadElk()
  let timer = 0
  const late = new Promise<never>((_resolve, reject) => {
    timer = window.setTimeout(() => reject(new Error('The layout takes too long.')), MAX_WAIT)
  })
  try {
    return await Promise.race([loaded.layout(graph), broken, late])
  } catch (error) {
    // What it is still busy with would hold up the next graph.
    loaded.terminateWorker()
    elk = null
    throw error
  } finally {
    clearTimeout(timer)
  }
}

const flatten = (nodes: LayoutNode[]): LayoutNode[] =>
  nodes.flatMap(node => [node, ...flatten(node.children ?? [])])

const getLabelSize = (link: dia.Link) => {
  const { width = 0, height = 0 } = link.label(0)?.attrs?.labelBody ?? {}
  return { width: Number(width), height: Number(height) }
}

export const canRoute = (nodes: LayoutNode[]) => flatten(nodes).length <= MAX_BOXES

const toElk = ({ element, children, frame }: LayoutNode): ElkNode => {
  const id = String(element.id)
  if (!children || !frame) return { id, ...element.size() }
  const { titleHeight, padding, minWidth } = frame
  const minimum = { width: minWidth + 2 * padding, height: titleHeight + padding }
  if (children.length === 0) return { id, ...minimum }
  return {
    id,
    children: children.map(toElk),
    layoutOptions: {
      'elk.padding': `[top=${titleHeight},left=${padding},bottom=${padding},right=${padding}]`,
      'elk.nodeSize.constraints': 'MINIMUM_SIZE',
      // From top to bottom, ELK takes these two the other way around.
      'elk.nodeSize.minimum': `(0,${minimum.width})`,
    },
  }
}

const getPlace = ({ x, y }: dia.Point, area: Area): LineEndPlace => {
  const fromMiddle = { x: x - area.x - area.width / 2, y: y - area.y - area.height / 2 }
  if (Math.abs(y - area.y) < 1) return { side: 'top', offset: fromMiddle.x }
  if (Math.abs(y - area.y - area.height) < 1) return { side: 'bottom', offset: fromMiddle.x }
  return { side: fromMiddle.x < 0 ? 'left' : 'right', offset: fromMiddle.y }
}

/** Work out where everything goes, without moving anything yet. */
export async function getRoutedLayout(
  nodes: LayoutNode[],
  links: dia.Link[]
): Promise<RoutedLayout> {
  const edges = links.map((link): ElkExtendedEdge => {
    const [source, target] = [String(link.source().id), String(link.target().id)]
    const edge = { id: String(link.id), sources: [source], targets: [target] }
    if (source !== target) return edge
    // Next to a box that is linked to itself there has to be room for the name. ELK skips one without text.
    return { ...edge, labels: [{ ...getLabelSize(link), text: 'name' }] }
  })
  const result = await runElk({
    id: 'root',
    layoutOptions: OPTIONS,
    children: nodes.map(toElk),
    edges,
  })
  const areas = new Map<string, Area>()
  const addAreas = ({ children = [] }: ElkNode) => {
    for (const child of children) {
      const { id, x = 0, y = 0, width = 0, height = 0 } = child
      areas.set(id, { x, y, width, height })
      addAreas(child)
    }
  }
  addAreas(result)
  const routes = new Map<string, Route>()
  for (const { id, sources, targets, sections, labels } of result.edges ?? []) {
    const section = sections?.[0]
    const [source, target] = [areas.get(sources[0]), areas.get(targets[0])]
    if (!section || !source || !target) continue
    const label = labels?.[0]
    const corners = section.bendPoints ?? []
    routes.set(id, {
      source: getPlace(section.startPoint, source),
      target: getPlace(section.endPoint, target),
      points: [
        section.startPoint,
        // The name is on the line, and not over the box.
        ...(label ? corners.map(({ y }) => ({ x: label.x! + label.width! / 2, y })) : corners),
        section.endPoint,
      ],
    })
  }
  return { areas, routes }
}

/** Put everything where the layout says. */
export const placeNodes = (nodes: LayoutNode[], { areas }: RoutedLayout) => {
  for (const { element, children } of flatten(nodes)) {
    const area = areas.get(String(element.id))
    if (!area) continue
    element.position(area.x, area.y)
    if (children) element.resize(area.width, area.height)
  }
}

const getEnd = (id: dia.Cell.ID | undefined, { side, offset }: LineEndPlace) => ({
  id,
  anchor: {
    name: side,
    args: side === 'top' || side === 'bottom' ? { dx: offset } : { dy: offset },
  },
  connectionPoint: { name: 'anchor' as const },
})

export const setRoute = (link: dia.Link, { source, target, points }: Route) => {
  link.source(getEnd(link.source().id, source))
  link.target(getEnd(link.target().id, target))
  link.vertices(points.slice(1, -1))
  link.connector('rounded', { radius: 9 })
}

export const moveRoute = (route: Route, by: dia.Point): Route => ({
  ...route,
  points: route.points.map(({ x, y }) => ({ x: x + by.x, y: y + by.y })),
})

/** A straight line again, for when one of its ends has moved. */
export const clearRoute = (link: dia.Link) => {
  link.source({ id: link.source().id })
  link.target({ id: link.target().id })
  link.vertices([])
  link.removeProp('connector')
}

/** Where along a straight part of a line its name can be, the best place first. */
const LABEL_PLACES = [0.5, 0.25, 0.75]

/**
 * Put the name of each relation on a straight part of its line where it covers no box and no other name, on
 * the longest one if there are several.
 */
export const placeLabels = (links: dia.Link[], routes: Map<string, Route>, boxes: g.Rect[]) => {
  const taken = [...boxes]
  const isLoop = (link: dia.Link) => link.source().id === link.target().id
  // Loops have the least room, so they come first.
  for (const link of links.toSorted((a, b) => Number(isLoop(b)) - Number(isLoop(a)))) {
    const route = routes.get(String(link.id))
    const { width, height } = getLabelSize(link)
    if (!route || width === 0) continue
    let length = 0
    const parts = route.points.slice(1).map((end, index) => {
      const line = new g.Line(route.points[index], end)
      const start = length
      length += line.length()
      return { line, start }
    })
    const places = parts
      .toSorted((a, b) => b.line.length() - a.line.length())
      .flatMap(({ line, start }) =>
        LABEL_PLACES.map(ratio => {
          const { x, y } = line.pointAt(ratio)
          return {
            distance: start + ratio * line.length(),
            area: new g.Rect(x - width / 2, y - height / 2, width, height),
          }
        })
      )
    const best = places.find(({ area }) => !taken.some(other => other.intersect(area))) ?? places[0]
    taken.push(best.area)
    link.label(0, { ...link.label(0), position: best.distance / length })
  }
}
