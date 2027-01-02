import type {
  Core,
  EdgeSingular,
  ElementDefinition,
  LayoutOptions,
  NodeSingular,
  StylesheetJson,
} from 'cytoscape'
import cytoscape from 'cytoscape'
import fcose from 'cytoscape-fcose'
import type { JoinedActivity } from '@/features/gocam/services/joinServices'
import type { Arrangement } from './arrangement'
import { findPlaces } from './arrangement'
import type { DrawnGraph, GraphStyle } from './camCanvas'
import {
  getModelChip,
  getModelBead,
  INK_COLOR,
  PLAIN_CANVAS_COLOR,
  SELECTED_COLOR,
  SHARED_COLOR,
  MOLECULE_DOT_COLOR,
} from './colors'
import type { DrawOptions, GraphCanvas, WindowPoint } from './graphCanvas'
import { Hover } from './hover'
import type { NetworkElements } from './networkElements'
import { getModelNetwork, getUnitNetwork } from './networkElements'
import { FONT_FAMILY } from './shapes'

cytoscape.use(fcose)

const MIN_ZOOM = 0.08
const MAX_ZOOM = 3
// Cytoscape doesn't read single quotes.
const NETWORK_FONT = FONT_FAMILY.replaceAll("'", '"')

/** Showing a few things doesn't make them larger than this. */
const MAX_FIT_ZOOM = 1.25
const PADDING = 40

const STYLE: StylesheetJson = [
  {
    selector: 'node',
    style: {
      width: 'data(size)',
      height: 'data(size)',
      'background-color': MOLECULE_DOT_COLOR,
      'border-color': 'white',
      'border-width': 2,
      label: 'data(label)',
      color: INK_COLOR,
      'font-family': NETWORK_FONT,
      'font-size': 15,
      'font-weight': 600,
      'text-valign': 'bottom',
      'text-margin-y': 5,
      'text-wrap': 'wrap',
      'text-max-width': '170px',
      'text-outline-color': PLAIN_CANVAS_COLOR,
      'text-outline-width': 3,
      // Letters too small to read only make the picture busy.
      'min-zoomed-font-size': 6,
    },
  },
  {
    selector: 'node[kind = "molecule"], node[kind = "chemical"]',
    style: { shape: 'round-rectangle', 'font-size': 11, 'font-weight': 400 },
  },
  { selector: 'node[kind = "model"]', style: { 'font-size': 14, 'border-width': 3 } },
  {
    selector: '.numbered',
    style: {
      'font-size': 22,
      'font-weight': 700,
      color: 'white',
      'text-valign': 'center',
      'text-margin-y': 0,
      'text-outline-width': 0,
    },
  },
  {
    selector: 'edge',
    style: {
      width: 'data(width)',
      'line-color': 'data(color)',
      'line-style': 'data(line)' as 'solid',
      'target-arrow-color': 'data(color)',
      'target-arrow-shape': 'data(end)' as 'triangle',
      'curve-style': 'bezier',
      label: 'data(label)',
      color: INK_COLOR,
      'font-family': NETWORK_FONT,
      'font-size': 13,
      'font-weight': 700,
      'text-background-color': 'white',
      'text-background-opacity': 1,
      'text-background-padding': '3px',
      'text-background-shape': 'roundrectangle',
      'min-zoomed-font-size': 6,
    },
  },
  { selector: '.between-models', style: { opacity: 0.75, 'min-zoomed-font-size': 9 } },
  { selector: '.faded', style: { opacity: 0.15 } },
  { selector: '.not-pointed', style: { opacity: 0.25 } },
  { selector: 'node.selected', style: { 'border-color': SELECTED_COLOR, 'border-width': 5 } },
  {
    selector: 'edge.selected',
    style: { 'line-color': SELECTED_COLOR, 'target-arrow-color': SELECTED_COLOR },
  },
]

/** Runs this with the same random numbers every time, so the same graph always looks the same. */
const withFixedChance = (run: () => void) => {
  const { random } = Math
  let last = 1
  Math.random = () => (last = (last * 16807) % 2147483647) / 2147483647
  try {
    run()
  } finally {
    Math.random = random
  }
}

/** Pulls together what is connected. What models share more is closer. */
const createLayout = (isOfModels: boolean) =>
  ({
    name: 'fcose',
    animate: false,
    fit: false,
    randomize: true,
    quality: 'proof',
    nodeSeparation: isOfModels ? 200 : 80,
    idealEdgeLength: isOfModels
      ? (edge: EdgeSingular) => 160 + 240 / (edge.data('selects') as string[]).length
      : 80,
    nodeRepulsion: isOfModels ? 90000 : 9000,
    nodeDimensionsIncludeLabels: true,
    packComponents: true,
  }) as unknown as LayoutOptions

/** Draws how models connect as a network of circles, with Cytoscape. */
export class NetworkCanvas implements GraphCanvas {
  onSelect: (uids: string[]) => void = () => {}
  onShowModel: (modelId: string) => void = () => {}
  onZoom: (scale: number) => void = () => {}
  onMove: (before: Arrangement) => void = () => {}

  private cy: Core
  private boxes: JoinedActivity[] = []
  private style: GraphStyle | null = null
  private hover = new Hover<NodeSingular | EdgeSingular>(thing => this.showConnections(thing))
  private elements: NetworkElements = { nodes: [], edges: [] }
  private selectedUids: string[] = []
  /** The circles are models, and not units. */
  private isOfModels = false

  /** `frame` is the part of the container that no panel covers. */
  constructor(
    private container: HTMLElement,
    private frame: HTMLElement
  ) {
    const el = document.createElement('div')
    el.style.cssText = 'position: absolute; inset: 0'
    container.appendChild(el)
    this.cy = cytoscape({
      container: el,
      style: STYLE,
      minZoom: MIN_ZOOM,
      maxZoom: MAX_ZOOM,
      // The page keeps the selection.
      autounselectify: true,
      boxSelectionEnabled: false,
    })
    // The canvas doesn't draw again by itself when the font of the page arrives.
    document.fonts.load(`600 15px ${FONT_FAMILY}`).then(() => {
      if (!this.cy.destroyed()) this.cy.style().update()
    })
    this.cy.on('mouseover', 'node', event => {
      el.title = event.target.data('title')
      el.style.cursor = 'pointer'
    })
    this.cy.on('mouseover', 'edge', () => (el.style.cursor = 'pointer'))
    this.cy.on('mouseout', () => {
      el.title = ''
      el.style.cursor = ''
    })
    this.cy.on('mouseover', 'node, edge', event => this.hover.moveTo(event.target))
    this.cy.on('mouseout', () => this.hover.moveTo(null))
    this.cy.on('zoom pan', () => this.hover.stop())
    let before: Arrangement = {}
    this.cy.on('grab', () => (before = this.getArrangement()))
    this.cy.on('drag', () => this.hover.stop())
    this.cy.on('dragfree', () => this.onMove(before))
    this.cy.on('zoom', () => this.onZoom(this.cy.zoom()))
    this.cy.on('tap', event => {
      if (event.target === this.cy) this.onSelect([])
    })
    this.cy.on('tap', 'node', event => {
      const id: string = event.target.id()
      if (event.target.data('kind') === 'model') return this.onShowModel(id)
      if (!event.originalEvent.shiftKey) return this.onSelect([id])
      const isSelected = this.selectedUids.includes(id)
      const others = this.selectedUids.filter(uid => uid !== id)
      this.onSelect(isSelected ? others : [...others, id])
    })
    this.cy.on('tap', 'edge', event => {
      const edge = this.elements.edges.find(({ id }) => id === event.target.id())
      if (edge) this.onSelect(edge.selects)
    })
  }

  draw(graph: DrawnGraph, { layout, models, isUpdate = false, arrangement }: DrawOptions) {
    const isOfModels = layout === 'models'
    this.isOfModels = isOfModels
    this.elements = isOfModels ? getModelNetwork(graph, models) : getUnitNetwork(graph)
    const { nodes, edges } = this.elements
    this.boxes = graph.activities
    const oldPositions = findPlaces(
      isUpdate ? this.getArrangement() : (arrangement ?? {}),
      nodes.map(({ id }) => id),
      graph.activities
    )
    this.hover.stop()
    this.cy.elements().remove()
    this.cy.add([
      ...nodes.map((data): ElementDefinition => ({ group: 'nodes', data: { ...data } })),
      ...edges.map((data): ElementDefinition => ({ group: 'edges', data: { ...data } })),
    ])
    if (isOfModels) {
      this.cy.nodes().toggleClass('numbered', nodes[0]?.label === '1')
      this.cy.edges().addClass('between-models')
    }
    if (oldPositions.size === 0) {
      withFixedChance(() => this.cy.layout(createLayout(isOfModels)).run())
      return this.fit()
    }
    // What is new goes next to what it is connected to.
    for (const node of this.cy.nodes()) {
      const neighbor = node.neighborhood('node').filter(other => oldPositions.has(other.id()))[0]
      const near = oldPositions.get(neighbor?.id() ?? '') ?? { x: 0, y: 0 }
      const { x, y } = oldPositions.get(node.id()) ?? { x: near.x + 60, y: near.y + 60 }
      node.position({ x, y })
    }
    if (!isUpdate) this.fit()
  }

  getArrangement() {
    return Object.fromEntries(
      this.cy.nodes().map(node => {
        const { x, y } = node.position()
        return [node.id(), { x, y }]
      })
    )
  }

  setArrangement(arrangement: Arrangement) {
    const old = this.getArrangement()
    const places = findPlaces(arrangement, Object.keys(old), this.boxes)
    this.hover.stop()
    this.cy.batch(() => {
      for (const [id, { x, y }] of places) this.cy.getElementById(id).position({ x, y })
    })
    this.reveal(
      [...places].filter(([id, { x, y }]) => old[id].x !== x || old[id].y !== y).map(([id]) => id)
    )
  }

  setStyle(style: GraphStyle) {
    const { selectedUids, colorBy, highlightedModelId, modelIds, focus } = style
    this.style = style
    this.selectedUids = selectedUids
    const isFaded = (ids: string[]) =>
      highlightedModelId !== null && !ids.includes(highlightedModelId)
    this.cy.batch(() => {
      for (const { id, kind, modelIds: ids } of this.elements.nodes) {
        const getColor = kind === 'model' ? getModelChip : getModelBead
        const colors = ids.map(modelId => getColor(modelIds.indexOf(modelId)))
        const isShared = ids.length > 1
        const isPie = isShared && colorBy === 'model'
        const node = this.cy.getElementById(id)
        node.style({
          'background-color':
            isShared && !isPie
              ? SHARED_COLOR
              : kind === 'molecule' && colorBy !== 'model'
                ? MOLECULE_DOT_COLOR
                : colors[0],
          // Cytoscape draws at most 16 parts.
          ...Object.fromEntries(
            (isPie ? colors.slice(0, 16) : []).flatMap((color, index, parts) => [
              [`pie-${index + 1}-background-color`, color],
              [`pie-${index + 1}-background-size`, `${100 / parts.length}%`],
            ])
          ),
          'pie-size': isPie ? '100%' : '0%',
        })
        const isLeftOut =
          focus !== null && !(kind === 'model' ? focus.modelIds.includes(id) : focus.uids.has(id))
        node
          .toggleClass('faded', isLeftOut || isFaded(ids))
          .toggleClass('selected', selectedUids.includes(id))
      }
      for (const { id, source, target, selects, modelIds: ids } of this.elements.edges) {
        const isLeftOut =
          focus !== null &&
          !(this.isOfModels
            ? selects.some(uid => focus.uids.has(uid))
            : [source, target].every(uid => focus.uids.has(uid)) &&
              (focus.uids.has(id) || selects.every(uid => focus.uids.has(uid))))
        this.cy
          .getElementById(id)
          .toggleClass('faded', isLeftOut || isFaded(ids))
          .toggleClass(
            'selected',
            this.isOfModels
              ? selects.some(uid => selectedUids.includes(uid))
              : selectedUids.includes(id) || selects.every(uid => selectedUids.includes(uid))
          )
      }
    })
  }

  zoomBy(factor: number, at?: WindowPoint) {
    const { x, y, width, height } = this.getFreeArea()
    const { left, top } = this.container.getBoundingClientRect()
    this.cy.zoom({
      level: this.cy.zoom() * factor,
      renderedPosition: at
        ? { x: at.clientX - left, y: at.clientY - top }
        : { x: x + width / 2, y: y + height / 2 },
    })
  }

  fit() {
    this.showElements(this.cy.elements())
  }

  showBoxes(uids: string[]) {
    this.showElements(this.find(uids))
  }

  reveal(uids: string[]) {
    const nodes = this.find(uids)
    if (nodes.empty()) return
    const { x, y, width, height } = this.getFreeArea()
    const area = nodes.renderedBoundingBox()
    const isVisible = area.x1 < x + width && area.x2 > x && area.y1 < y + height && area.y2 > y
    if (isVisible) return
    this.cy.panBy({
      x: x + width / 2 - (area.x1 + area.x2) / 2,
      y: y + height / 2 - (area.y1 + area.y2) / 2,
    })
  }

  toPng() {
    return this.cy.png({
      full: true,
      scale: 2,
      maxWidth: 8000,
      maxHeight: 8000,
      bg: 'white',
      output: 'blob-promise',
    })
  }

  destroy() {
    this.hover.stop()
    const el = this.cy.container()
    this.cy.destroy()
    el?.remove()
  }

  /** Fade all but this circle or line, its lines and what they lead to. */
  private showConnections(thing: NodeSingular | EdgeSingular | null) {
    // What the curator follows or highlights is not to be disturbed.
    const isPointing = thing !== null && !this.style?.focus && !this.style?.highlightedModelId
    this.cy.batch(() => {
      this.cy.elements().removeClass('not-pointed')
      if (!isPointing) return
      const pointed = this.cy.getElementById(thing.id())
      const near = pointed.closedNeighborhood().union(pointed.connectedNodes())
      // A chemical link is a circle of its own, between what it connects.
      const all = near.union(near.filter('[kind = "chemical"]').closedNeighborhood())
      this.cy.elements().difference(all).addClass('not-pointed')
    })
  }

  /** The nodes of these boxes. Between models it is the lines that stand for them, with both ends. */
  private find(uids: string[]) {
    return this.cy
      .nodes()
      .filter(node => uids.includes(node.id()))
      .union(
        this.cy
          .edges()
          .filter(edge => (edge.data('selects') as string[]).some(uid => uids.includes(uid)))
          .connectedNodes('[kind = "model"]')
      )
  }

  private getFreeArea() {
    const outer = this.container.getBoundingClientRect()
    const { left, top, width, height } = this.frame.getBoundingClientRect()
    return { x: left - outer.left, y: top - outer.top, width, height }
  }

  private showElements(elements: cytoscape.CollectionReturnValue) {
    if (elements.empty()) return
    const { x, y, width, height } = this.getFreeArea()
    const area = elements.boundingBox()
    const zoom = Math.min(
      MAX_FIT_ZOOM,
      Math.max(MIN_ZOOM, Math.min((width - 2 * PADDING) / area.w, (height - 2 * PADDING) / area.h))
    )
    this.cy.viewport({
      zoom,
      pan: {
        x: x + width / 2 - zoom * (area.x1 + area.w / 2),
        y: y + height / 2 - zoom * (area.y1 + area.h / 2),
      },
    })
  }
}
