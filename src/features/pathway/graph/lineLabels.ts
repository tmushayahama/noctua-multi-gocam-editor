import type { anchors, dia } from '@joint/core'
import { g } from '@joint/core'
import { CellBox } from './shapes'

/** Between two lines that connect the same boxes. */
const LINE_GAP = 24
/** Lines next to each other take at most this part of a box. */
const MAX_SPREAD = 0.6
/** Where along lines that connect the same boxes their first and last name are. */
const [FIRST_RATIO, LAST_RATIO] = [0.3, 0.7]
/** Where along a line its name can be. */
const LABEL_RATIOS = [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8]
const USUAL_RATIO = 0.5

/** For JointJS: as far beside the middle of a box as the line says, seen along the line. */
export const besideAnchor: anchors.Anchor = (
  { model },
  _magnet,
  _ref,
  args,
  _end,
  { model: link }
) => {
  const [source, target] = [link.getSourceElement(), link.getTargetElement()].map(
    element => element?.getBBox().center() ?? new g.Point()
  )
  const { x, y } = target.difference(source)
  const distance = Math.hypot(x, y) || 1
  const { shift } = args as { shift: number }
  return (model as dia.Element)
    .getBBox()
    .center()
    .offset((-y / distance) * shift, (x / distance) * shift)
}

/** Lines between the same two boxes go next to each other, each with its name at another height. */
export const spreadLines = (graph: dia.Graph) => {
  const links = graph.getLinks().filter(link => link.source().id !== link.target().id)
  const getEnds = (link: dia.Link) => [link.source().id, link.target().id].map(String)
  const groups = Map.groupBy(links, link => getEnds(link).sort().join('\n'))
  for (const group of groups.values()) {
    if (group.length === 1) continue
    const sizes = [group[0].getSourceElement(), group[0].getTargetElement()].flatMap(element =>
      element ? Object.values(element.size()) : []
    )
    const last = group.length - 1
    const gap = Math.min(LINE_GAP, (MAX_SPREAD * Math.min(...sizes)) / last)
    const [start] = getEnds(group[0])
    group.forEach((link, index) => {
      const isTurned = link.source().id !== start
      const shift = (index - last / 2) * gap * (isTurned ? -1 : 1)
      const ratio = FIRST_RATIO + (index / last) * (LAST_RATIO - FIRST_RATIO)
      for (const end of ['source', 'target']) {
        link.prop([end, 'anchor'], { name: 'beside', args: { shift } })
      }
      if (link.label(0)) link.prop(['labels', 0, 'position'], isTurned ? 1 - ratio : ratio)
    })
  }
}

const getRatio = ({ position }: dia.Link.Label) =>
  typeof position === 'number' ? position : USUAL_RATIO

const getOverlap = (a: dia.BBox, b: dia.BBox) =>
  Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)) *
  Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y))

/** What a name should not cover: units and molecules, and the titles of cells and models. */
const getTakenAreas = (graph: dia.Graph) =>
  graph
    .getElements()
    .map(element => (element instanceof CellBox ? element.getTitleArea() : element.getBBox()))

/** Where the name of a relation is when it is at this part of its line. */
const getLabelArea = (view: dia.LinkView, label: dia.Link.Label, ratio: number): dia.BBox => {
  const [width, height] = [label.attrs?.labelBody?.width, label.attrs?.labelBody?.height].map(
    Number
  )
  const { x, y } = view.getPointAtRatio(ratio)
  return { x: x - width / 2, y: y - height / 2, width, height }
}

/**
 * Put the name of each relation where it covers no box and no other name, or else the least of them, as near as
 * possible to where it is. The lines have to be drawn already.
 */
export const placeLabels = (paper: dia.Paper) => {
  const taken = getTakenAreas(paper.model)
  for (const link of paper.model.getLinks()) {
    const label = link.label(0)
    if (!label) continue
    const view = link.findView(paper) as dia.LinkView
    const wanted = getRatio(label)
    let best: { ratio: number; area: dia.BBox; overlap: number } | null = null
    for (const ratio of [wanted, ...LABEL_RATIOS].toSorted(
      (a, b) => Math.abs(a - wanted) - Math.abs(b - wanted)
    )) {
      const area = getLabelArea(view, label, ratio)
      const overlap = taken.reduce((total, other) => total + getOverlap(area, other), 0)
      if (!best || overlap < best.overlap) best = { ratio, area, overlap }
      if (overlap === 0) break
    }
    if (!best) continue
    taken.push(best.area)
    if (best.ratio !== wanted) link.prop(['labels', 0, 'position'], best.ratio)
  }
}
