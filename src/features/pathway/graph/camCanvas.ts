import { dia } from '@joint/core'
import * as dagre from 'dagre'
import { Relations } from '@/@noctua.core/models/relations'
import { ActivityType, RootTypes } from '@/features/gocam/models/cam'
import type {
  JoinedActivity,
  JoinedEdge,
  JoinedGraph,
} from '@/features/gocam/services/joinServices'
import { getBoxRows, getTermLabel } from '@/features/gocam/services/joinServices'
import { cellNamespace, NodeCellList, NodeCellMolecule, NodeLink } from './shapes'

const MIN_SCALE = 0.05
const MAX_SCALE = 3

const createElement = (box: JoinedActivity): dia.Element => {
  const [{ enabledBy, rootNode, nodes }] = box.activities
  if (box.type === ActivityType.MOLECULE) {
    const location = nodes.find(node => node.rootTypes.includes(RootTypes.CELLULAR_COMPONENT))
    const label = getTermLabel(rootNode) + (location ? `\nlocated in: ${location.label}` : '')
    return NodeCellMolecule.create(box.uid, label)
  }
  const heading = getTermLabel(enabledBy ?? rootNode)
  return NodeCellList.create(box.uid, heading, getBoxRows(box), box.activities.length)
}

const createLink = (edge: JoinedEdge, moleculeIds: Set<string>): NodeLink =>
  // An input reads better flowing into the unit, though the model states it the other way around.
  edge.id === Relations.HAS_INPUT && moleculeIds.has(edge.targetId)
    ? NodeLink.create(edge.id, 'input of', edge.targetId, edge.sourceId)
    : NodeLink.create(edge.id, edge.label, edge.sourceId, edge.targetId)

/** Place the elements from top to bottom, following the links. */
const arrange = (elements: dia.Element[], links: NodeLink[]) => {
  const layout = new dagre.graphlib.Graph()
  layout.setGraph({ rankdir: 'TB', ranksep: 60, nodesep: 40 })
  layout.setDefaultEdgeLabel(() => ({}))
  for (const element of elements) layout.setNode(String(element.id), { ...element.size() })
  for (const link of links) layout.setEdge(String(link.source().id), String(link.target().id))
  dagre.layout(layout)
  for (const element of elements) {
    const { x, y, width, height } = layout.node(String(element.id))
    element.position(x - width / 2, y - height / 2)
  }
}

/** The JointJS side of the canvas. Shows a joined graph and handles moving around in it. */
export class CamCanvas {
  private graph = new dia.Graph({}, { cellNamespace })
  private paper: dia.Paper
  private stopPanning = new AbortController()

  constructor(container: HTMLElement) {
    // JointJS removes its element when destroyed, so it gets one of its own.
    const el = document.createElement('div')
    container.appendChild(el)
    this.paper = new dia.Paper({
      el,
      model: this.graph,
      cellViewNamespace: cellNamespace,
      width: '100%',
      height: '100%',
      async: true,
      sorting: dia.Paper.sorting.APPROX,
      defaultConnectionPoint: { name: 'boundary', args: { sticky: true } },
      defaultConnector: { name: 'smooth' },
      // Boxes can be dragged. Arrows can't be redrawn until there is editing.
      interactive: {
        elementMove: true,
        linkMove: false,
        labelMove: false,
        addLinkFromMagnet: false,
      },
    })
    this.listen()
  }

  draw({ activities, edges }: JoinedGraph) {
    const moleculeIds = new Set(
      activities.filter(({ type }) => type === ActivityType.MOLECULE).map(({ uid }) => uid)
    )
    const elements = activities.map(createElement)
    const links = edges.map(edge => createLink(edge, moleculeIds))
    arrange(elements, links)
    this.graph.resetCells([...elements, ...links])
    this.paper.transformToFitContent({
      useModelGeometry: true,
      padding: 20,
      minScale: MIN_SCALE,
      maxScale: 1,
      horizontalAlign: 'middle',
      verticalAlign: 'middle',
    })
  }

  destroy() {
    this.stopPanning.abort()
    this.paper.remove()
  }

  private listen() {
    this.paper.on('paper:pan', (event: dia.Event, deltaX: number, deltaY: number) => {
      event.preventDefault()
      this.pan(-deltaX, -deltaY)
    })
    // Ctrl and the wheel, or pinching on a touchpad.
    this.paper.on('paper:pinch', (event: dia.Event, x: number, y: number, factor: number) => {
      event.preventDefault()
      const scale = this.paper.scale().sx * factor
      this.paper.scaleUniformAtPoint(Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale)), { x, y })
    })

    // Dragging goes on when the pointer leaves the canvas, so this listens to the window.
    let isPanning = false
    this.paper.on('blank:pointerdown', () => {
      isPanning = true
    })
    const { signal } = this.stopPanning
    window.addEventListener(
      'pointermove',
      event => isPanning && this.pan(event.movementX, event.movementY),
      { signal }
    )
    window.addEventListener('pointerup', () => (isPanning = false), { signal })
  }

  private pan(deltaX: number, deltaY: number) {
    const { tx, ty } = this.paper.translate()
    this.paper.translate(tx + deltaX, ty + deltaY)
  }
}
