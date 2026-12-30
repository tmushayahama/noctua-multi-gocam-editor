import type { dia } from '@joint/core'
import { g } from '@joint/core'

type Side = 'top' | 'bottom' | 'left' | 'right'

/** Where a line leaves or enters a box: a side, and how far from its middle. */
interface LineEnd {
  side: Side
  offset: number
}

/** One curve from box to box. */
export interface SoftLine {
  source: LineEnd
  target: LineEnd
  /** How far it goes straight ahead at both ends before it turns, compared to a usual one. */
  bulge: number
}

interface Box {
  id: dia.Cell.ID
  area: g.Rect
}

type Curve = [dia.Point, dia.Point, dia.Point, dia.Point]

const SIDES: Side[] = ['bottom', 'top', 'right', 'left']
const DIRECTIONS: Record<Side, dia.Point> = {
  top: { x: 0, y: -1 },
  bottom: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
}
const BULGES = [1, 1.7, 2.6]
const [MIN_LEAD, MAX_LEAD] = [28, 180]
/** How close a line may come to a box it doesn't belong to. */
const CLEARANCE = 6
/** Between two lines at the same side of a box. */
const END_GAP = 22
/** How much longer a line may be to go from top to bottom, like most of them. */
const TURNED_COST = 60
/** The same, for not having to swing around something. */
const AROUND_COST = 160
/** The same, for not ending where others do. */
const CROWDED_COST = 120
/** How much longer a line may be to stay out of a box. */
const CROSSING_COST = 500
/** Smaller than any box. */
const SAMPLE_LENGTH = 12

const isLevel = (side: Side) => side === 'top' || side === 'bottom'

/** Lines don't touch the corners of a box. */
const getMostOffset = (area: g.Rect, side: Side) => (isLevel(side) ? area.width : area.height) * 0.4

/** A line starts on the half of the side that is nearer to where it goes. */
const getOffsetTowards = (area: g.Rect, side: Side, to: g.Point) => {
  const { x, y } = to.difference(area.center())
  const share = (isLevel(side) ? x : y) / (Math.abs(x) + Math.abs(y) || 1)
  return share * getMostOffset(area, side) * 0.7
}

const getPoint = ({ side, offset }: LineEnd, area: g.Rect): dia.Point => {
  const { x, y } = area.center()
  return isLevel(side)
    ? { x: x + offset, y: side === 'top' ? area.y : area.y + area.height }
    : { x: side === 'left' ? area.x : area.x + area.width, y: y + offset }
}

const getCurve = (start: dia.Point, end: dia.Point, { source, target, bulge }: SoftLine): Curve => {
  const lead = (point: dia.Point, { side }: LineEnd) => {
    const [across, along] = [Math.abs(end.x - start.x), Math.abs(end.y - start.y)]
    // Around something, it has to swing out more the longer it is.
    const isAround = source.side === target.side
    const ahead = isAround ? (across + along) / 2 : isLevel(side) ? along : across
    const length = Math.min(Math.max(ahead / 2, MIN_LEAD), MAX_LEAD) * bulge
    return {
      x: point.x + DIRECTIONS[side].x * length,
      y: point.y + DIRECTIONS[side].y * length,
    }
  }
  return [start, lead(start, source), lead(end, target), end]
}

const getPath = ([start, ...rest]: Curve) =>
  new g.Path([
    g.Path.createSegment('M', new g.Point(start)),
    g.Path.createSegment('C', ...rest.map(point => new g.Point(point))),
  ])

/** For JointJS, which works out the two points. */
export const softConnector = (
  start: dia.Point,
  end: dia.Point,
  _corners: dia.Point[],
  line: unknown
) => getPath(getCurve(start, end, line as SoftLine))

const getDistance = (a: dia.Point, b: dia.Point) => Math.hypot(b.x - a.x, b.y - a.y)

/** About right, and quick. */
const getLength = ([a, b, c, d]: Curve) =>
  (getDistance(a, d) + getDistance(a, b) + getDistance(b, c) + getDistance(c, d)) / 2

const getSamples = ([a, b, c, d]: Curve, length: number) => {
  const count = Math.ceil(length / SAMPLE_LENGTH) + 1
  return Array.from({ length: count + 1 }, (_, index) => {
    const t = index / count
    const s = 1 - t
    const [p, q, r, u] = [s * s * s, 3 * s * s * t, 3 * s * t * t, t * t * t]
    return { x: p * a.x + q * b.x + r * c.x + u * d.x, y: p * a.y + q * b.y + r * c.y + u * d.y }
  })
}

const grow = ({ x, y, width, height }: g.Rect, by: number) =>
  new g.Rect(x - by, y - by, width + 2 * by, height + 2 * by)

/** Whether a line that leaves on this side goes ahead, and doesn't have to turn back. */
const isTowards = (side: Side, from: dia.Point, to: dia.Point) => {
  const [x, y] = [to.x - from.x, to.y - from.y]
  return x * DIRECTIONS[side].x + y * DIRECTIONS[side].y > 0.15 * Math.hypot(x, y)
}

/** The place at a side that is the nearest to where the line goes, and that no other line has if there is one. */
const findEnd = (area: g.Rect, side: Side, to: g.Point, taken: number[]) => {
  const most = getMostOffset(area, side)
  const start = getOffsetTowards(area, side, to)
  const isFree = (offset: number) =>
    Math.abs(offset) <= most && taken.every(other => Math.abs(other - offset) >= END_GAP)
  for (let step = 0; step <= 2 * most; step += 4) {
    for (const offset of [start + step, start - step]) {
      if (isFree(offset)) return { end: { side, offset }, isCrowded: false }
    }
  }
  return { end: { side, offset: start }, isCrowded: true }
}

/** The shortest curve for each line, from the sides where it stays out of other boxes if there are any. */
export const getSoftLines = (links: dia.Link[], boxes: Box[]) => {
  const boxById = new Map(boxes.map(box => [box.id, box]))
  const takenOffsets = new Map<string, number[]>()
  const getTaken = ({ id }: Box, side: Side) => {
    const key = `${side} ${id}`
    if (!takenOffsets.has(key)) takenOffsets.set(key, [])
    return takenOffsets.get(key)!
  }
  const lines = links.flatMap(link => {
    const [source, target] = [link.source().id, link.target().id].map(id => id && boxById.get(id))
    // A line from a box to itself is a loop at its side.
    if (!source || !target || source === target) return []
    const distance = source.area.center().distance(target.area.center())
    return [{ id: String(link.id), source, target, distance }]
  })
  const grown = boxes.map(({ area }) => grow(area, CLEARANCE))
  const softLines = new Map<string, SoftLine>()
  // The short ones first, since they have the least room.
  for (const { id, source, target } of lines.toSorted((a, b) => a.distance - b.distance)) {
    const areas = grown.filter((_area, index) => boxes[index] !== source && boxes[index] !== target)
    // In its own boxes a line may only be at its ends.
    areas.push(grow(source.area, -4), grow(target.area, -4))
    const [from, to] = [source.area.center(), target.area.center()]
    const starts = SIDES.map(side => findEnd(source.area, side, to, getTaken(source, side)))
    const ends = SIDES.map(side => findEnd(target.area, side, from, getTaken(target, side)))
    const curves = starts.flatMap(({ end: sourceEnd, isCrowded }) =>
      ends.flatMap(({ end: targetEnd, isCrowded: isTargetCrowded }) => {
        const [start, end] = [getPoint(sourceEnd, source.area), getPoint(targetEnd, target.area)]
        const isAround = sourceEnd.side === targetEnd.side
        const isDirect =
          isTowards(sourceEnd.side, start, end) && isTowards(targetEnd.side, end, start)
        if (!isDirect && !isAround) return []
        const isDown = sourceEnd.side === 'bottom' && targetEnd.side === 'top'
        const extraCost =
          (isDown ? 0 : isAround ? AROUND_COST : TURNED_COST) +
          (Number(isCrowded) + Number(isTargetCrowded)) * CROWDED_COST
        return BULGES.map(bulge => {
          const line: SoftLine = { source: sourceEnd, target: targetEnd, bulge }
          const curve = getCurve(start, end, line)
          const length = getLength(curve)
          return { line, curve, length, cost: length + extraCost }
        })
      })
    )
    let best: { line: SoftLine; cost: number } | null = null
    for (const { line, curve, length, cost } of curves.toSorted((a, b) => a.cost - b.cost)) {
      if (best && cost >= best.cost) break
      const [xs, ys] = [curve.map(({ x }) => x), curve.map(({ y }) => y)]
      const [left, right, top, bottom] = [
        Math.min(...xs),
        Math.max(...xs),
        Math.min(...ys),
        Math.max(...ys),
      ]
      const near = areas.filter(
        ({ x, y, width, height }) => x < right && x + width > left && y < bottom && y + height > top
      )
      const points = near.length > 0 ? getSamples(curve, length) : []
      const crossed = near.filter(area => points.some(point => area.containsPoint(point)))
      const total = cost + crossed.length * CROSSING_COST
      if (!best || total < best.cost) best = { line, cost: total }
    }
    if (!best) continue
    softLines.set(id, best.line)
    getTaken(source, best.line.source.side).push(best.line.source.offset)
    getTaken(target, best.line.target.side).push(best.line.target.offset)
  }
  return softLines
}

const getEnd = (id: dia.Cell.ID | undefined, { side, offset }: LineEnd) => ({
  id,
  anchor: { name: side, args: isLevel(side) ? { dx: offset } : { dy: offset } },
  connectionPoint: { name: 'anchor' as const },
})

export const setSoftLine = (link: dia.Link, line: SoftLine) => {
  link.source(getEnd(link.source().id, line.source))
  link.target(getEnd(link.target().id, line.target))
  link.prop('connector', { name: 'soft', args: line }, { rewrite: true })
}

/** The sides where two boxes face each other. */
const getFacingSides = (source: g.Rect, target: g.Rect): [Side, Side] => {
  if (target.y >= source.y + source.height) return ['bottom', 'top']
  if (target.y + target.height <= source.y) return ['top', 'bottom']
  return target.center().x > source.center().x ? ['right', 'left'] : ['left', 'right']
}

/** While a box is moved by hand, its lines stay at their place, or change to the side that now faces the other box. */
export const followBoxes = (line: SoftLine, source: g.Rect, target: g.Rect): SoftLine => {
  const [start, end] = [getPoint(line.source, source), getPoint(line.target, target)]
  const isDirect =
    isTowards(line.source.side, start, end) && isTowards(line.target.side, end, start)
  if (isDirect || line.source.side === line.target.side) return line
  const [sourceSide, targetSide] = getFacingSides(source, target)
  return {
    source: { side: sourceSide, offset: getOffsetTowards(source, sourceSide, target.center()) },
    target: { side: targetSide, offset: getOffsetTowards(target, targetSide, source.center()) },
    bulge: 1,
  }
}

/** Where along a line its name can be, the best place first. */
const LABEL_PLACES = [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8]

/** The points at these parts of the length of a curve. */
const getPointsAlong = (curve: Curve, ratios: number[]) => {
  const samples = getSamples(curve, getLength(curve))
  let total = 0
  const lengths = samples.map((point, index) => {
    if (index > 0) total += getDistance(samples[index - 1], point)
    return total
  })
  return ratios.map(ratio => ({
    ratio,
    point: samples[lengths.findIndex(length => length >= ratio * total)],
  }))
}

/** Put the name of each relation on its line, where it covers no box and no other name if there is such a place. */
export const placeLabels = (links: dia.Link[], lines: Map<string, SoftLine>, boxes: Box[]) => {
  const areaById = new Map(boxes.map(({ id, area }) => [id, area]))
  const taken = boxes.map(({ area }) => area)
  for (const link of links) {
    const line = lines.get(String(link.id))
    const label = link.label(0)
    const [width, height] = [
      Number(label?.attrs?.labelBody?.width ?? 0),
      Number(label?.attrs?.labelBody?.height ?? 0),
    ]
    const [source, target] = [link.source().id, link.target().id].map(id => id && areaById.get(id))
    if (!line || !source || !target || width === 0) continue
    const curve = getCurve(getPoint(line.source, source), getPoint(line.target, target), line)
    const places = getPointsAlong(curve, LABEL_PLACES).map(({ ratio, point }) => ({
      ratio,
      area: new g.Rect(point.x - width / 2, point.y - height / 2, width, height),
    }))
    const best = places.find(({ area }) => !taken.some(other => other.intersect(area))) ?? places[0]
    taken.push(best.area)
    link.label(0, { ...label, position: best.ratio })
  }
}
