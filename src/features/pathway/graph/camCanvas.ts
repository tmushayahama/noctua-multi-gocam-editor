import { anchors, connectors, dia } from '@joint/core'
import type { g } from '@joint/core'
import { ActivityType } from '@/features/gocam/models/cam'
import type {
  JoinedActivity,
  JoinedEdge,
  JoinedGraph,
} from '@/features/gocam/services/joinServices'
import type { ChemicalLink } from '@/features/gocam/services/chemicalLinks'
import {
  getLinkedMolecules,
  getPlaceLabel,
  lacksLocation,
} from '@/features/gocam/services/chemicalLinks'
import type { ProteinLink } from '@/features/gocam/services/proteinLinks'
import { getLinkedUnits } from '@/features/gocam/services/proteinLinks'
import { getCountLabel, getModelIds } from '@/features/gocam/services/copies'
import { findBoxes, getBoxLabel, getBoxRows } from '@/features/gocam/services/joinServices'
import type { NearMiss } from '@/features/gocam/services/nearMisses'
import { getCellTypeLabel, getTermLabel, isLocation } from '@/features/gocam/services/unitFields'
import { getCellPlaces } from './cellGroups'
import {
  CHEMICAL_LINK_COLOR,
  getModelColor,
  getModelBead,
  getModelChip,
  MOLECULE_COLOR,
  NEAR_MISS_COLOR,
  PLAIN_MOLECULE_COLOR,
  PLAIN_SHARED_COLOR,
  PLAIN_UNIT_COLOR,
  PROTEIN_LINK_COLOR,
  NO_CELL_COLOR,
  SELECTED_COLOR,
  SHARED_COLOR,
  SINGLE_COLOR,
  UNIT_COLOR,
  UNIT_EDGE_COLOR,
} from './colors'
import type { Arrangement, Place } from './arrangement'
import { findPlaces } from './arrangement'
import { BoxTitle } from './boxTitle'
import { exportPng, exportSvg } from './exportPicture'
import type { DrawOptions, GraphCanvas, GraphView, Opening, WindowPoint } from './graphCanvas'
import { Hover } from './hover'
import type { LayoutNode } from './layout'
import { arrange, arrangeColumns, keepPositions } from './layout'
import { LabeledLinkView } from './labeledLinkView'
import { besideAnchor, placeLabels, spreadLines } from './lineLabels'
import type { DrawnModel } from './modelBoxes'
import { getGapIndex, getHome, getHomes, orderModels } from './modelBoxes'
import { CardBox, cellNamespace, getPlainFarLabel, MoleculeBox, UnitBox } from './plainShapes'
import { getMoleculeUids, isDrawnReversed } from './relationStyles'
import {
  CellBox,
  ChemicalNode,
  DottedLink,
  getCellFrame,
  getPlainFrame,
  MODEL_FRAME,
  NodeCellList,
  NodeCellMolecule,
  NodeLink,
} from './shapes'
import type { SoftLine } from './softLines'
import { followBoxes, getSoftLines, setSoftLine, softConnector } from './softLines'

const MIN_SCALE = 0.05
const MAX_SCALE = 3
/** Below this the boxes show only their name, in large letters. */
const FAR_SCALE = 0.4
/** Below this the text on arrows is too small to read, and only in the way. */
const LABELS_SCALE = 0.55
/** From here on a card shows all its terms, because they can be read. */
const NEAR_SCALE = 1.1
/** The largest that boxes are brought into view: life-size, or for cards where their small terms are easy to read. */
const MAX_OPEN_SCALE = { card: 1.3, other: 1 }
/** The functions and terms in the boxes are easy to read at the one, and can just be read at the other. */
const READABLE_SCALE = 0.7
const MIN_READABLE_SCALE = 0.55
/** Around what is brought into view. */
const MARGIN = 20
const FADED = 0.15
/** Cards are low, so a line that ends near a corner would run along their side. These meet it straight. */
const LINES = {
  smooth: { name: 'smooth' },
  straightEnds: { name: 'curve', args: { distanceCoefficient: 0.4 } },
} as const
/** A pointer that moves no further, in pixels, is still a click. */
const CLICK_DISTANCE = 5

export type GraphLayout = 'flow' | 'cells' | 'models'
export type ColorBy = 'default' | 'shared' | 'model'

/** The joined models, with what the app works out about them. */
export interface DrawnGraph extends JoinedGraph {
  chemicalLinks: ChemicalLink[]
  proteinLinks: ProteinLink[]
  nearMisses: NearMiss[]
}

export interface GraphStyle {
  selectedUids: string[]
  colorBy: ColorBy
  highlightedModelId: string | null
  /** In list order, which decides their colors. */
  modelIds: string[]
  /** What keeps its full color. Null when that is everything. */
  focus: Focus | null
}

interface WatchedBox {
  uid: string
  /** Of its middle, on the screen. */
  position: dia.Point
}

/** Boxes, arrows and links that the curator follows, and their models. */
export interface Focus {
  uids: Set<string>
  modelIds: string[]
}

/** An empty place in a cell or model box. */
const isInside = ({ model }: dia.ElementView, { target }: dia.Event) =>
  model instanceof CellBox && (target as Element).matches('[joint-selector="body"]')

const createElement = (
  box: JoinedActivity,
  { view, models, showsTerms }: DrawOptions
): dia.Element => {
  const isPlain = view !== 'cell'
  const { uid, type, activities } = box
  if (type === ActivityType.MOLECULE) {
    const location = activities[0].nodes.find(isLocation)
    const place = location ? getTermLabel(location) : ''
    return (isPlain ? MoleculeBox : NodeCellMolecule).create(
      uid,
      getBoxLabel(box),
      place,
      getCountLabel(activities)
    )
  }
  const modelIds = getModelIds(activities)
  const unit = {
    uid,
    label: getBoxLabel(box),
    rows: getBoxRows(box),
    count: getCountLabel(activities),
    chips: models
      .filter(({ id }) => modelIds.includes(id))
      .map(({ index }) => ({
        number: index + 1,
        color: getModelChip(index),
        beadColor: getModelBead(index),
      })),
  }
  if (view === 'cards') return CardBox.createCard(unit)
  return isPlain ? UnitBox.create(unit, showsTerms) : NodeCellList.create(unit)
}

const createLink = (edge: JoinedEdge, moleculeUids: Set<string>): NodeLink =>
  isDrawnReversed(edge, moleculeUids)
    ? NodeLink.create(edge, 'input of', edge.targetId, edge.sourceId)
    : NodeLink.create(edge, edge.label, edge.sourceId, edge.targetId)

/** From each circle that has the chemical to the link, or the other way when it is only used there. */
const createChemicalLines = ({ uid, made, used }: ChemicalLink) => {
  const madeUids = new Set(made.map(({ boxUid }) => boxUid))
  const usedUids = new Set(used.map(({ boxUid }) => boxUid))
  const unlocated = [...made, ...used].filter(({ molecule }) => lacksLocation(molecule))
  return [...new Set([...madeUids, ...usedUids])].map(boxUid => {
    const isMade = madeUids.has(boxUid)
    return DottedLink.create({
      uid: `${uid} ${boxUid}`,
      sourceId: isMade ? boxUid : uid,
      targetId: isMade ? uid : boxUid,
      color: CHEMICAL_LINK_COLOR,
      label: unlocated.some(end => end.boxUid === boxUid) ? 'location not stated' : undefined,
      hasSourceArrow: isMade && usedUids.has(boxUid),
      hasTargetArrow: true,
    })
  })
}

const createProteinLine = ({ uid, relation, boxUids: [sourceId, targetId] }: ProteinLink) =>
  DottedLink.create({
    uid,
    sourceId,
    targetId,
    color: PROTEIN_LINK_COLOR,
    label: relation,
    hasTargetArrow: true,
  })

const createNearMissLine = ({ uid, boxUids: [sourceId, targetId], reasons }: NearMiss) =>
  DottedLink.create({
    uid,
    sourceId,
    targetId,
    color: NEAR_MISS_COLOR,
    label: reasons.join(', '),
  })

/** Its name is drawn apart from it. */
const setLinkOpacity = (link: dia.Link, opacity: number) => {
  link.attr('root/opacity', opacity)
  if (link.label(0)) link.prop(['labels', 0, 'attrs', 'root', 'opacity'], opacity)
}

/** One color, or a part for each. */
const getFill = (colors: string[]) =>
  colors.length === 1
    ? colors[0]
    : {
        type: 'linearGradient' as const,
        stops: colors.flatMap((color, index) => [
          { offset: `${(index / colors.length) * 100}%`, color },
          { offset: `${((index + 1) / colors.length) * 100}%`, color },
        ]),
      }

/** Draws the graph with JointJS, as plain boxes or as a cell, and handles moving around in it. */
export class CamCanvas implements GraphCanvas {
  onSelect: (uids: string[]) => void = () => {}
  onShowModel: (modelId: string) => void = () => {}
  onZoom: (scale: number) => void = () => {}
  onMove: (before: Arrangement) => void = () => {}

  private graph = new dia.Graph({}, { cellNamespace })
  private paper: dia.Paper
  private boxes = new Map<string, JoinedActivity>()
  private edges = new Map<string, JoinedEdge>()
  private chemicalLinks: ChemicalLink[] = []
  /** The two boxes a line is between, or the link it stands for, by the ID of the line. */
  private dottedLines = new Map<dia.Cell.ID, string[]>()
  private selectedUids: string[] = []
  private style: GraphStyle | null = null
  /** In "Boxes", the lines that are curves around the boxes, and how each is drawn, by its ID. */
  private curvedLinks: dia.Link[] = []
  private softLines = new Map<string, SoftLine>()
  /** The names of relations get a place once the lines are drawn. */
  private hasNewLines = false
  private hover = new Hover<dia.Cell>(cell => this.showConnections(cell))
  private view: GraphView = 'cards'
  private layout: GraphLayout = 'flow'
  private showsTerms = false
  private opening: Opening = 'auto'
  /** How everything is stacked: cell boxes, organelle boxes, arrows, then units and molecules. */
  private stacking = new Map<dia.Cell.ID, number | undefined>()
  private stopListening = new AbortController()
  private hovered: dia.ElementView | null = null
  private pressedAt: WindowPoint = { clientX: 0, clientY: 0 }

  /** `frame` is the part of the container that no panel covers. */
  constructor(
    private container: HTMLElement,
    private frame: HTMLElement
  ) {
    // JointJS removes its element when destroyed, so it gets one of its own.
    const el = document.createElement('div')
    container.appendChild(el)
    el.addEventListener('pointerdown', event => (this.pressedAt = event), { capture: true })
    this.paper = new dia.Paper({
      el,
      model: this.graph,
      cellViewNamespace: cellNamespace,
      linkView: LabeledLinkView,
      labelsLayer: 'cells',
      width: '100%',
      height: '100%',
      async: true,
      sorting: dia.Paper.sorting.APPROX,
      // JointJS counts how often the pointer moves, so a quick drag would be a click too.
      clickThreshold: Infinity,
      guard: event => event.type === 'click' && this.hasDragged(event),
      defaultConnectionPoint: { name: 'boundary', args: { sticky: true } },
      defaultConnector: LINES.smooth,
      connectorNamespace: { ...connectors, soft: softConnector },
      anchorNamespace: { ...anchors, beside: besideAnchor },
      // Dragging a box only changes the drawing. Relations are edited in a dialog.
      interactive: {
        elementMove: true,
        linkMove: false,
        labelMove: false,
        addLinkFromMagnet: false,
      },
      // Dropping something on a cell box puts it in that box. A model only takes what is its own.
      embeddingMode: true,
      findParentBy: 'pointer',
      validateEmbedding: (child, parent) =>
        parent.model instanceof CellBox &&
        !(child.model instanceof CellBox) &&
        (this.layout !== 'models' || this.getModelBoxId(child.model.id) === parent.model.id),
    })
    this.paper.on('scale', () => {
      this.hover.stop()
      this.updateFar()
      this.updateCursor()
      this.onZoom(this.paper.scale().sx)
    })
    // The cytoplasm moves along with what is in it.
    this.paper.on('translate', (x: number, y: number) => {
      this.hover.stop()
      this.container.style.backgroundPosition = `${x}px ${y}px`
    })
    this.paper.on('render:done', () => {
      if (!this.hasNewLines) return
      this.hasNewLines = false
      placeLabels(this.paper)
    })
    this.updateFar()
    this.listenForMoving()
    this.listenForSelecting()
    this.listenForHovering(el)
  }

  draw(
    { activities, edges, chemicalLinks, proteinLinks, nearMisses }: DrawnGraph,
    options: DrawOptions
  ) {
    const { view, layout, models, opening, arrangement } = options
    const showsTerms = view === 'boxes' && options.showsTerms
    const isUpdate = options.isUpdate ?? false
    const isFirst = this.boxes.size === 0
    // A unit that is shared from now on, or no longer, has to leave its place in this layout.
    const isKept = isUpdate && (layout !== 'models' || !this.hasNewHomes(activities))
    const before = isUpdate ? isKept && this.getArrangement() : arrangement
    const oldPositions = isKept ? this.getPositions(activities) : new Map<string, dia.Point>()
    const selectedUnitUids = findBoxes(
      { activities: [...this.boxes.values()], edges: [] },
      this.selectedUids
    ).flatMap(box => box.activities.map(({ uid }) => uid))
    const moleculeUids = getMoleculeUids({ activities })
    const elements = activities.map(box => createElement(box, options))
    const chemicalNodes = chemicalLinks.map((link): LayoutNode => {
      const element = ChemicalNode.create(
        link.uid,
        getTermLabel(link.chemical),
        getPlaceLabel(link)
      )
      if (view !== 'cell') {
        const { width, height } = element.size()
        element.attr({
          body: { rx: 7, ry: 7, fill: PLAIN_SHARED_COLOR.fill },
          farLabel: getPlainFarLabel(link.chemical.label, width, height),
        })
      }
      return { element }
    })
    const chemicalLines = chemicalLinks.map(createChemicalLines)
    const nearMissLines = nearMisses.map(createNearMissLine)
    // Near-misses don't count for the layout, so showing them moves nothing.
    const links = [
      ...edges.map(edge => createLink(edge, moleculeUids)),
      ...chemicalLines.flat(),
      ...proteinLinks.map(createProteinLine),
    ]

    const columns =
      layout === 'models'
        ? this.groupByModel(
            elements,
            chemicalNodes,
            { activities, chemicalLinks, proteinLinks },
            options
          )
        : null
    const nodes: LayoutNode[] =
      columns?.flat(2) ??
      (layout === 'cells'
        ? this.groupByCell(elements, activities, edges, view)
        : elements.map(element => ({ element }))
      ).concat(chemicalNodes)
    const flatten = (node: LayoutNode): dia.Element[] => [
      node.element,
      ...(node.children ?? []).flatMap(flatten),
    ]
    const embed = ({ element, children = [] }: LayoutNode) => {
      children.forEach(embed)
      element.embed(children.map(child => child.element))
    }

    const isResized =
      !isFirst && this.view === view && this.layout === layout && this.showsTerms !== showsTerms
    // Looked up while the old drawing is still there.
    const watched = isResized ? this.getWatchedBox() : null
    this.view = view
    this.layout = layout
    this.showsTerms = showsTerms
    const isOpenedAnew = this.opening !== opening
    this.opening = opening
    this.boxes = new Map(activities.map(box => [box.uid, box]))
    this.edges = new Map(edges.map(edge => [edge.uid, edge]))
    this.chemicalLinks = chemicalLinks
    this.dottedLines = new Map([
      ...chemicalLinks.flatMap(({ uid }, index) =>
        chemicalLines[index].map(({ id }): [dia.Cell.ID, string[]] => [id, [uid]])
      ),
      ...proteinLinks.map(({ uid }): [dia.Cell.ID, string[]] => [uid, [uid]]),
      ...nearMisses.map(({ uid, boxUids }): [dia.Cell.ID, string[]] => [uid, boxUids]),
    ])
    this.paper.options.defaultConnector = view === 'cards' ? LINES.straightEnds : LINES.smooth
    this.hover.stop()
    this.graph.resetCells([...nodes.flatMap(flatten), ...links, ...nearMissLines])
    this.stacking = new Map(this.graph.getCells().map(cell => [cell.id, cell.z()]))
    const places = before ? this.findPlaces(before) : null
    if (columns) arrangeColumns(columns, links)
    else arrange(nodes, links)
    keepPositions(nodes, (!isUpdate && places) || oldPositions)
    nodes.forEach(embed)
    if (places && this.isAllAsBefore(places)) this.setPlaces(places)
    this.curvedLinks = view === 'boxes' ? links : []
    this.drawSoftLines()
    if (view !== 'boxes') spreadLines(this.graph)
    this.hasNewLines = true
    for (const element of this.graph.getElements()) {
      if (element instanceof CellBox)
        BoxTitle.show(element, this.paper, !CellBox.getModelId(element.id))
    }
    if (this.style) this.setStyle(this.style)
    if (watched && this.boxes.has(watched.uid)) return this.keepInPlace(watched)
    if (!isUpdate || isFirst || isOpenedAnew) return this.open(models)
    if (!isKept) {
      // The unit a box is named after can be the one that was deleted.
      const [boxes, boxesOfRest] = [this.selectedUids, selectedUnitUids].map(uids =>
        findBoxes({ activities, edges }, uids).map(({ uid }) => uid)
      )
      this.reveal(boxes.length > 0 ? boxes : boxesOfRest, true)
    }
  }

  getArrangement() {
    return Object.fromEntries(
      this.graph.getElements().map((element): [string, Place] => {
        const { x, y } = element.position()
        const { width, height } = element.size()
        const parentId = element.parent()
        const home = this.layout === 'models' ? this.getModelBoxId(element.id) : null
        return [
          String(element.id),
          {
            x,
            y,
            width,
            height,
            ...((parentId || home) && { parentId: String(parentId || home) }),
            ...(home && !parentId && { isOutside: true }),
          },
        ]
      })
    )
  }

  setArrangement(arrangement: Arrangement) {
    const old = this.getArrangement()
    const places = this.findPlaces(arrangement) ?? new Map<string, Place>()
    this.hover.stop()
    this.setPlaces(places)
    this.drawSoftLines()
    this.hasNewLines = true
    this.reveal(
      [...places].filter(([id, { x, y }]) => old[id].x !== x || old[id].y !== y).map(([id]) => id)
    )
  }

  /** Null when a unit has become shared since then, or is no longer, because then it belongs somewhere else. */
  private findPlaces(arrangement: Arrangement) {
    const ids = this.graph.getElements().map(({ id }) => String(id))
    const places = findPlaces(arrangement, ids, [...this.boxes.values()])
    const isOutdated =
      this.layout === 'models' &&
      [...places].some(([id, { parentId = null }]) => parentId !== this.getModelBoxId(id))
    return isOutdated || places.size === 0 ? null : places
  }

  /** Nothing is new or has another size, so the boxes around it all still fit. */
  private isAllAsBefore(places: Map<string, Place>) {
    return this.graph.getElements().every(element => {
      const place = places.get(String(element.id))
      const { width, height } = element.size()
      if (!place?.width || !place.height) return false
      // Kept ones are in whole pixels.
      const isSame = Math.abs(place.width - width) < 1 && Math.abs(place.height - height) < 1
      return isSame || element instanceof CellBox
    })
  }

  private setPlaces(places: Map<string, Place>) {
    for (const [id, { x, y, width, height, parentId, isOutside }] of places) {
      const element = this.graph.getCell(id) as dia.Element
      element.position(x, y)
      if (element instanceof CellBox && width && height) element.resize(width, height)
      const newParentId = isOutside ? undefined : parentId
      if ((element.parent() || undefined) === newParentId) continue
      element.getParentCell()?.unembed(element)
      if (newParentId) this.graph.getCell(newParentId)?.embed(element)
    }
  }

  private drawSoftLines() {
    const boxes = this.graph
      .getElements()
      .filter(element => !(element instanceof CellBox))
      .map(element => ({ id: element.id, area: element.getBBox() }))
    this.softLines = getSoftLines(this.curvedLinks, boxes)
    for (const link of this.curvedLinks) {
      const line = this.softLines.get(String(link.id))
      if (line) setSoftLine(link, line)
    }
  }

  setStyle(style: GraphStyle) {
    const { selectedUids, colorBy, highlightedModelId, modelIds, focus } = style
    this.style = style
    this.selectedUids = selectedUids
    const modelColors = new Map(modelIds.map((id, index) => [id, getModelColor(index)]))
    const isFaded = (items: { modelId: string }[], uids: string[]) =>
      (highlightedModelId !== null &&
        !items.some(({ modelId }) => modelId === highlightedModelId)) ||
      (focus !== null && !uids.every(uid => focus.uids.has(uid)))

    for (const { uid, type, activities } of this.boxes.values()) {
      const element = this.graph.getCell(uid)
      const isUnit = type === ActivityType.ACTIVITY
      const modelIdsOfBox = getModelIds(activities)
      if (this.view !== 'cell') {
        const isShared = modelIdsOfBox.length > 1
        const kind = isShared
          ? PLAIN_SHARED_COLOR
          : isUnit
            ? PLAIN_UNIT_COLOR
            : PLAIN_MOLECULE_COLOR
        const isSelected = selectedUids.includes(uid)
        element.attr({
          root: { opacity: isFaded(activities, [uid]) ? FADED : 1 },
          body: {
            fill:
              colorBy === 'model'
                ? getFill(modelIdsOfBox.map(id => modelColors.get(id) ?? SINGLE_COLOR))
                : kind.fill,
            stroke: isSelected
              ? SELECTED_COLOR
              : isShared || !isUnit
                ? kind.stroke
                : getModelBead(modelIds.indexOf(modelIdsOfBox[0])),
            strokeWidth: isSelected ? 4 : isShared ? 2.5 : 1.5,
            vectorEffect: isSelected ? 'non-scaling-stroke' : 'none',
          },
        })
        continue
      }
      const colors = {
        default: [isUnit ? UNIT_COLOR : MOLECULE_COLOR.fill],
        shared: [modelIdsOfBox.length > 1 ? SHARED_COLOR : SINGLE_COLOR],
        model: modelIdsOfBox.map(id => modelColors.get(id) ?? SINGLE_COLOR),
      }[colorBy]
      const hasCell = !isUnit || getCellTypeLabel(activities[0]) !== ''
      const isSelected = selectedUids.includes(uid)
      const paint = {
        fill: getFill(colors),
        stroke: isSelected
          ? SELECTED_COLOR
          : hasCell
            ? isUnit
              ? UNIT_EDGE_COLOR
              : MOLECULE_COLOR.stroke
            : NO_CELL_COLOR,
        strokeWidth: isSelected ? 4 : hasCell ? 1.75 : 3,
        strokeDasharray: hasCell || isSelected ? 'none' : '8 5',
        // As easy to see from far away.
        vectorEffect: isSelected ? 'non-scaling-stroke' : 'none',
      }
      element.attr({
        root: { opacity: isFaded(activities, [uid]) ? FADED : 1 },
        body: paint,
        ...(isUnit && { farBody: paint }),
      })
    }
    for (const modelId of modelIds) {
      const box = this.graph.getCell(CellBox.getModelBoxId(modelId))
      const isLeftOut = focus !== null && !focus.modelIds.includes(modelId)
      box?.attr('root/opacity', isLeftOut || isFaded([{ modelId }], []) ? FADED : 1)
    }
    for (const { uid, edges } of this.edges.values()) {
      const link = this.graph.getCell(uid) as NodeLink
      setLinkOpacity(link, isFaded(edges, [uid]) ? FADED : 1)
      link.setSelected(selectedUids.includes(uid))
    }
    for (const link of this.chemicalLinks) {
      const node = this.graph.getCell(link.uid) as ChemicalNode
      node.attr('root/opacity', isFaded(getLinkedMolecules(link), [link.uid]) ? FADED : 1)
      node.setSelected(selectedUids.includes(link.uid))
    }
    for (const line of this.graph.getLinks()) {
      if (!(line instanceof DottedLink)) continue
      const ends = [line.source().id, line.target().id].map(String)
      const units = ends.flatMap(id => this.boxes.get(id)?.activities ?? [])
      const uids = [...ends, ...(this.dottedLines.get(line.id) ?? [])]
      setLinkOpacity(line, isFaded(units, uids) ? FADED : 1)
      line.setSelected(selectedUids.includes(String(line.id)))
    }
  }

  zoomBy(factor: number, at?: WindowPoint) {
    const point = at
      ? this.paper.clientToLocalPoint(at.clientX, at.clientY)
      : this.getVisibleArea().center()
    const scale = this.paper.scale().sx * factor
    this.paper.scaleUniformAtPoint(Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale)), point)
  }

  fit() {
    this.showArea(this.graph.getBBox())
  }

  showBoxes(uids: string[]) {
    this.showArea(this.graph.getCellsBBox(uids.flatMap(uid => this.graph.getCell(uid) ?? [])))
  }

  /** Move these boxes into view if none of them is, or not all of them whole, without zooming. */
  reveal(uids: string[], isWhole = false) {
    const area = this.graph.getCellsBBox(uids.flatMap(uid => this.graph.getCell(uid) ?? []))
    const visible = this.getVisibleArea()
    if (!area || (isWhole ? visible.containsRect(area) : area.intersect(visible))) return
    const { sx } = this.paper.scale()
    const { x, y } = visible.center().difference(area.center())
    this.pan(x * sx, y * sx)
  }

  toPng() {
    return exportPng(this.paper)
  }

  async toSvg() {
    return exportSvg(this.paper)
  }

  destroy() {
    this.hover.stop()
    this.stopListening.abort()
    this.paper.remove()
  }

  /** Where the units of these boxes are drawn now. */
  private getPositions(activities: JoinedActivity[]) {
    const oldBoxes = new Map(
      [...this.boxes.values()].flatMap(box => box.activities.map(({ uid }) => [uid, box.uid]))
    )
    const areas = [...this.boxes.keys()].map(uid => this.graph.getCell(uid).getBBox())
    const positions = new Map<string, dia.Point>()
    // The box of a model can be empty, and then nothing inside says where it was. A chemical link has
    // no units.
    for (const element of this.graph.getElements()) {
      if (element instanceof CellBox || element instanceof ChemicalNode) {
        positions.set(String(element.id), element.position())
      }
    }
    const takenUids = new Set<string>()
    // A box that keeps its name comes first, because units that leave it are placed next to it.
    const ordered = activities.toSorted(
      (a, b) => Number(this.boxes.has(b.uid)) - Number(this.boxes.has(a.uid))
    )
    for (const box of ordered) {
      const oldUid = box.activities.flatMap(({ uid }) => oldBoxes.get(uid) ?? [])[0]
      const element = oldUid && this.graph.getCell(oldUid)
      if (!element || !element.isElement()) continue
      const area = element.getBBox()
      if (takenUids.has(oldUid)) {
        while (areas.some(other => other.intersect(area))) area.x += 40
        areas.push(area)
      }
      positions.set(box.uid, { x: area.x, y: area.y })
      takenUids.add(oldUid)
    }
    return positions
  }

  /** Something is drawn in another model than before, or between models. */
  private hasNewHomes(activities: JoinedActivity[]) {
    const oldHomes = getHomes(this.boxes.values())
    return [...getHomes(activities)].some(
      ([uid, home]) => oldHomes.has(uid) && oldHomes.get(uid) !== home
    )
  }

  private getModelBoxId(uid: dia.Cell.ID) {
    const box = this.boxes.get(String(uid))
    const home = box && getHome(box)
    return home ? CellBox.getModelBoxId(home) : null
  }

  /** The first view: everything, or when that is too small to read, the part that connects the most. */
  private open(models: DrawnModel[]) {
    this.fit()
    if (this.opening === 'whole' || models.length === 0) return
    if (this.paper.scale().sx >= MIN_READABLE_SCALE) return
    const [start, ...others] = (
      this.layout === 'models' ? this.getMostShared(models) : this.getBusiestUnit()
    ).map(id => this.graph.getCell(id).getBBox())
    if (!start) return
    // As much of what it is connected to as can be read with it, the nearest first.
    const { width, height } = this.frame.getBoundingClientRect()
    const fits = (area: g.Rect) =>
      area.width * MIN_READABLE_SCALE <= width - 2 * MARGIN &&
      area.height * MIN_READABLE_SCALE <= height - 2 * MARGIN
    const middle = start.center()
    const area = others
      .toSorted((a, b) => middle.squaredDistance(a.center()) - middle.squaredDistance(b.center()))
      .reduce((area, other) => (fits(area.union(other)) ? area.union(other) : area), start)
    this.showArea(area, MIN_READABLE_SCALE, READABLE_SCALE)
    this.stayInside()
  }

  /** The model that shares the most, and then what it shares. */
  private getMostShared(models: DrawnModel[]): dia.Cell.ID[] {
    const shared = [...this.boxes.values()].filter(box => !getHome(box))
    const getShared = (modelId: string) =>
      shared.filter(({ activities }) => activities.some(unit => unit.modelId === modelId))
    const { id } = models.reduce((best, model) =>
      getShared(model.id).length > getShared(best.id).length ? model : best
    )
    return [CellBox.getModelBoxId(id), ...getShared(id).map(({ uid }) => uid)]
  }

  /** The unit of the most models, and of those the one with the most lines, and then what these lead to. */
  private getBusiestUnit(): dia.Cell.ID[] {
    const [busiest] = [...this.boxes.values()]
      .filter(({ type }) => type === ActivityType.ACTIVITY)
      .map(({ uid, activities }) => {
        const element = this.graph.getCell(uid) as dia.Element
        return {
          ids: [element, ...this.graph.getNeighbors(element)].map(({ id }) => id),
          models: getModelIds(activities).length,
          lines: this.graph.getConnectedLinks(element).length,
        }
      })
      .toSorted((a, b) => b.models - a.models || b.lines - a.lines)
    return busiest?.ids ?? []
  }

  /** Past the edge of the graph is nothing to see, so the view goes back to it. */
  private stayInside() {
    const all = this.graph.getBBox()
    if (!all) return
    const visible = this.getVisibleArea()
    const { sx } = this.paper.scale()
    const getShift = (from: number, size: number, start: number, length: number) =>
      size >= length
        ? start + length / 2 - (from + size / 2)
        : Math.min(Math.max(from, start - MARGIN), start + length + MARGIN - size) - from
    const x = getShift(visible.x, visible.width, all.x, all.width)
    const y = getShift(visible.y, visible.height, all.y, all.height)
    this.pan(-x * sx, -y * sx)
  }

  private getSelectedBoxes() {
    return this.selectedUids.filter(uid => this.boxes.has(uid))
  }

  private showArea(
    area: dia.BBox | null,
    minScale = MIN_SCALE,
    maxScale = MAX_OPEN_SCALE[this.view === 'cards' ? 'card' : 'other']
  ) {
    if (!area) return
    const isTooHigh = area.height * minScale > this.frame.clientHeight - 2 * MARGIN
    this.paper.transformToFitContent({
      contentArea: area,
      padding: this.getPadding(),
      minScale,
      maxScale,
      horizontalAlign: 'middle',
      // The title of a model is at its top.
      verticalAlign: isTooHigh ? 'top' : 'middle',
    })
  }

  private getPadding() {
    const outer = this.container.getBoundingClientRect()
    const inner = this.frame.getBoundingClientRect()
    return {
      left: inner.left - outer.left + MARGIN,
      top: inner.top - outer.top + MARGIN,
      right: outer.right - inner.right + MARGIN,
      bottom: outer.bottom - inner.bottom + MARGIN,
    }
  }

  /** The box the curator looks at: a selected one in view, or else the one nearest to the middle. */
  private getWatchedBox(): WatchedBox | null {
    const visible = this.getVisibleArea()
    const boxes = [...this.boxes.keys()].map(uid => ({
      uid,
      area: this.graph.getCell(uid).getBBox(),
    }))
    const selected = boxes.filter(
      ({ uid, area }) => this.selectedUids.includes(uid) && area.intersect(visible)
    )
    const middle = visible.center()
    const distance = ({ area }: (typeof boxes)[number]) => area.center().squaredDistance(middle)
    const [nearest] = (selected.length > 0 ? selected : boxes).toSorted(
      (a, b) => distance(a) - distance(b)
    )
    return (
      nearest && { uid: nearest.uid, position: this.paper.localToPaperPoint(nearest.area.center()) }
    )
  }

  /** A box stays where it was on the screen, large enough to read its terms. */
  private keepInPlace({ uid, position }: WatchedBox) {
    const scale = Math.max(this.paper.scale().sx, this.showsTerms ? READABLE_SCALE : 0)
    this.paper.scale(scale)
    const center = this.paper.localToPaperPoint(this.graph.getCell(uid).getBBox().center())
    this.pan(position.x - center.x, position.y - center.y)
  }

  private getVisibleArea() {
    return this.paper.clientToLocalRect(this.frame.getBoundingClientRect())
  }

  private updateFar() {
    const { sx } = this.paper.scale()
    const isFar = sx < FAR_SCALE
    this.container.classList.toggle('is-far', isFar)
    this.container.classList.toggle('is-small', sx < LABELS_SCALE)
    this.container.classList.toggle('is-near', sx >= NEAR_SCALE)
    // In steps, because each change makes the browser style the whole drawing again.
    const width = `${Math.round((0.6 + 2 * Math.min(sx, LABELS_SCALE)) * 4) / 4}px`
    const { style } = this.container
    if (style.getPropertyValue('--line-width') !== width) style.setProperty('--line-width', width)
  }

  /** Two columns for each model: the model, then what it shares with models further on. */
  private groupByModel(
    elements: dia.Element[],
    chemicalNodes: LayoutNode[],
    { activities, chemicalLinks, proteinLinks }: Omit<DrawnGraph, 'edges' | 'nearMisses'>,
    { models, view }: DrawOptions
  ): LayoutNode[][][] {
    const chemicals = chemicalLinks.map(link => ({ activities: getLinkedMolecules(link) }))
    const proteins = proteinLinks.map(link => ({ activities: getLinkedUnits(link) }))
    const ordered = orderModels(
      models.map(({ id }) => id),
      [...activities, ...chemicals, ...proteins]
    )
    return ordered.map((modelId, index) => {
      const own: LayoutNode[] = []
      const shared: LayoutNode[] = []
      activities.forEach((box, position) => {
        const home = getHome(box)
        if (home === modelId) {
          own.push({
            element: elements[position],
            isAside: view !== 'cell' && box.type === ActivityType.MOLECULE,
          })
        }
        if (!home && getGapIndex(box, ordered) === index)
          shared.push({ element: elements[position] })
      })
      shared.push(
        ...chemicalNodes.filter(
          (_node, position) => getGapIndex(chemicals[position], ordered) === index
        )
      )
      const element = CellBox.createForModel(models.find(({ id }) => id === modelId)!)
      return [[{ element, children: own, frame: MODEL_FRAME }], shared]
    })
  }

  /** Units and molecules inside organelles inside cell types. */
  private groupByCell(
    elements: dia.Element[],
    activities: JoinedActivity[],
    edges: JoinedEdge[],
    view: GraphView
  ): LayoutNode[] {
    const places = getCellPlaces(activities, edges)
    const outside: LayoutNode[] = []
    const cells = new Map<string, LayoutNode>()
    const organelles = new Map<string, LayoutNode>()
    const getGroup = (
      groups: Map<string, LayoutNode>,
      key: string,
      siblings: LayoutNode[],
      label: string,
      kind: 'cell' | 'organelle'
    ) => {
      const existing = groups.get(key)
      if (existing) return existing.children!
      const isPlain = view !== 'cell'
      const id = `place ${key}`
      const group = {
        element: isPlain ? CellBox.createPlain(id, label, kind) : CellBox.create(id, label, kind),
        children: [],
        frame: (isPlain ? getPlainFrame : getCellFrame)(label, kind),
      }
      groups.set(key, group)
      siblings.push(group)
      return group.children as LayoutNode[]
    }
    for (const element of elements) {
      const { cell, organelle } = places.get(String(element.id))!
      let siblings = outside
      if (cell) siblings = getGroup(cells, cell, outside, cell, 'cell')
      if (organelle) {
        siblings = getGroup(organelles, `${cell}|${organelle}`, siblings, organelle, 'organelle')
      }
      siblings.push({ element })
    }
    return outside
  }

  private listenForMoving() {
    this.paper.on('blank:pointerdown', event => this.dragBackground(event))
    this.paper.on('element:mouseenter', (elementView: dia.ElementView) => {
      this.hovered = elementView
      this.updateCursor()
    })

    // The other selected boxes follow the one that is dragged.
    let last = { x: 0, y: 0 }
    /** Those to what stays where it is. Null when nothing has moved yet. */
    let movedLines: dia.Link[] | null = null
    let before: Arrangement = {}
    this.paper.on('element:pointerdown', (elementView: dia.ElementView, event: dia.Event) => {
      last = elementView.model.position()
      movedLines = null
      before = this.getArrangement()
      if (!isInside(elementView, event)) return
      if (!event.shiftKey && !this.canFillView(elementView.model)) return
      elementView.preventDefaultInteraction(event)
      this.dragBackground(event)
    })
    this.paper.on('element:pointermove', ({ model }: dia.ElementView) => {
      this.hover.stop()
      const { x, y } = model.position()
      if (this.selectedUids.includes(String(model.id))) {
        for (const uid of this.selectedUids) {
          const element = this.graph.getCell(uid)
          if (element !== model && element?.isElement()) element.translate(x - last.x, y - last.y)
        }
      }
      movedLines ??= this.getLinesFrom(model)
      for (const link of movedLines) {
        const [line, source, target] = [
          this.softLines.get(String(link.id)),
          link.getSourceCell(),
          link.getTargetCell(),
        ]
        if (!line || !source || !target) continue
        const followed = followBoxes(line, source.getBBox(), target.getBBox())
        if (followed === line) continue
        this.softLines.set(String(link.id), followed)
        setSoftLine(link, followed)
      }
      last = { x, y }
    })
    // JointJS raises what is dragged, with its arrows, and leaves it there.
    this.paper.on('element:pointerup', () => {
      for (const cell of this.graph.getCells()) cell.set('z', this.stacking.get(cell.id))
      if (!movedLines) return
      movedLines = null
      this.hasNewLines = true
      this.onMove(before)
    })
  }

  /** The lines from what is dragged to the rest. */
  private getLinesFrom(dragged: dia.Element) {
    const isSelected = this.selectedUids.includes(String(dragged.id))
    const others = isSelected ? this.selectedUids.flatMap(uid => this.graph.getCell(uid) ?? []) : []
    const movedIds = new Set(
      [dragged, ...others]
        .flatMap(cell => [cell, ...cell.getEmbeddedCells({ deep: true })])
        .map(({ id }) => id)
    )
    return this.graph.getLinks().filter(line => {
      const ends = [line.source().id, line.target().id]
      return ends.filter(id => id && movedIds.has(id)).length === 1
    })
  }

  private listenForHovering(el: HTMLElement) {
    el.addEventListener('pointermove', ({ target, buttons }) => {
      if (buttons > 0) return
      const cell = this.paper.findView(target as SVGElement)?.model
      // Inside a cell or model box there is always something, so that says nothing.
      this.hover.moveTo(cell && !(cell instanceof CellBox) ? cell : null)
    })
    el.addEventListener('pointerleave', () => this.hover.moveTo(null))
  }

  /** Fade all but this box or line, its lines and what they lead to. */
  private showConnections(cell: dia.Cell | null) {
    const { container, graph } = this
    // What the curator follows or highlights is not to be disturbed.
    const isPointing = cell !== null && !this.style?.focus && !this.style?.highlightedModelId
    container.classList.toggle('is-pointing', isPointing)
    if (!isPointing) return
    const lines = (cell.isLink() ? [cell] : graph.getConnectedLinks(cell)) as dia.Link[]
    const getEnds = (link: dia.Link) =>
      [link.getSourceElement(), link.getTargetElement()].filter(end => end !== null)
    // A chemical link is a box of its own, between what it connects.
    const chemicalNodes = lines.flatMap(getEnds).filter(end => end instanceof ChemicalNode)
    const allLines = [...lines, ...chemicalNodes.flatMap(node => graph.getConnectedLinks(node))]
    const boxes = [...(cell.isElement() ? [cell] : []), ...allLines.flatMap(getEnds)]
    const ids = new Set(
      [...allLines, ...boxes, ...boxes.flatMap(box => box.getAncestors())].map(({ id }) =>
        String(id)
      )
    )
    for (const el of container.querySelectorAll('[model-id]')) {
      el.classList.toggle('is-pointed', ids.has(el.getAttribute('model-id')!))
    }
  }

  private listenForSelecting() {
    this.paper.on('element:pointerclick', (elementView: dia.ElementView, event: dia.Event) => {
      if (isInside(elementView, event)) return this.clickBackground(event)
      const { model } = elementView
      const uid = String(model.id)
      if (model instanceof ChemicalNode) return this.onSelect([uid])
      if (model instanceof CellBox) {
        const isTitle = (event.target as Element).closest(
          '[joint-selector="label"], [joint-selector="farTitle"]'
        )
        const modelId = CellBox.getModelId(model.id)
        if (isTitle && modelId) this.onShowModel(modelId)
      }
      if (!this.boxes.has(uid)) return
      if (!event.shiftKey) return this.onSelect([uid])
      const others = this.getSelectedBoxes().filter(other => other !== uid)
      this.onSelect(this.selectedUids.includes(uid) ? others : [...others, uid])
    })
    this.paper.on('link:pointerclick', ({ model }: dia.LinkView) => {
      const edge = this.edges.get(String(model.id))?.edges[0]
      this.onSelect(edge ? [edge.uid] : (this.dottedLines.get(model.id) ?? []))
    })
    this.paper.on('blank:pointerclick', (event: dia.Event) => this.clickBackground(event))
  }

  /** Whether a cell or model box can fill the view. Then it moves the view, or there would be no way out of it. */
  private canFillView(box: dia.Element) {
    const { width, height } = box.size()
    const { sx } = this.paper.scale()
    return width * sx >= this.frame.clientWidth && height * sx >= this.frame.clientHeight
  }

  /** Shows what dragging an empty place in a box will move. */
  private updateCursor() {
    if (!(this.hovered?.model instanceof CellBox)) return
    this.hovered.el.classList.toggle('cursor-move', !this.canFillView(this.hovered.model))
  }

  private hasDragged({ clientX, clientY }: dia.Event) {
    const { pressedAt } = this
    const distance = Math.hypot(clientX! - pressedAt.clientX, clientY! - pressedAt.clientY)
    return distance > CLICK_DISTANCE
  }

  private clickBackground(event: dia.Event) {
    if (!event.shiftKey) this.onSelect([])
  }

  private dragBackground(event: dia.Event) {
    if (event.shiftKey) return this.drawRectangle(event.clientX!, event.clientY!)
    this.whileDragging(({ movementX, movementY }) => this.pan(movementX, movementY))
  }

  /** Shift and drag: select everything the rectangle touches. */
  private drawRectangle(startX: number, startY: number) {
    const rectangle = document.createElement('div')
    rectangle.className = 'graph-rectangle'
    this.container.appendChild(rectangle)
    let area = new DOMRect(startX, startY, 0, 0)
    this.whileDragging(
      ({ clientX, clientY }) => {
        area = new DOMRect(
          Math.min(startX, clientX),
          Math.min(startY, clientY),
          Math.abs(clientX - startX),
          Math.abs(clientY - startY)
        )
        const { left, top } = this.container.getBoundingClientRect()
        rectangle.style.inset = `${area.y - top}px auto auto ${area.x - left}px`
        rectangle.style.width = `${area.width}px`
        rectangle.style.height = `${area.height}px`
      },
      () => {
        rectangle.remove()
        const uids = this.graph
          .findElementsInArea(this.paper.clientToLocalRect(area))
          .map(({ id }) => String(id))
        const boxUids = uids.filter(uid => this.boxes.has(uid))
        this.onSelect([...new Set([...this.getSelectedBoxes(), ...boxUids])])
      }
    )
  }

  /** Dragging goes on when the pointer leaves the canvas, so this listens to the window. */
  private whileDragging(onMove: (event: PointerEvent) => void, onEnd?: () => void) {
    const end = new AbortController()
    const options = { signal: AbortSignal.any([end.signal, this.stopListening.signal]) }
    window.addEventListener('pointermove', onMove, options)
    window.addEventListener(
      'pointerup',
      () => {
        end.abort()
        onEnd?.()
      },
      options
    )
  }

  private pan(deltaX: number, deltaY: number) {
    const { tx, ty } = this.paper.translate()
    this.paper.translate(tx + deltaX, ty + deltaY)
  }
}
