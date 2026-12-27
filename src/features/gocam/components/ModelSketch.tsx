import type React from 'react'
import { useId, useMemo } from 'react'
import * as dagre from 'dagre'
import {
  getEdgeColor,
  INK_COLOR,
  PLAIN_MOLECULE_COLOR,
  PLAIN_SHARED_COLOR,
  PLAIN_UNIT_COLOR,
} from '@/features/pathway/graph/colors'
import { ActivityType } from '../models/cam'
import type { JoinedGraph } from '../services/joinServices'
import { getBoxLabel } from '../services/joinServices'
import { splitName } from '../services/names'

const UNIT = { width: 132, height: 38 }
const MOLECULE = { width: 116, height: 26 }
const MAX_LETTERS = 15

const shorten = (text: string) =>
  text.length > MAX_LETTERS ? `${text.slice(0, MAX_LETTERS - 1)}…` : text

/** Where everything goes, from top to bottom along the arrows. */
const arrange = ({ activities, edges }: JoinedGraph) => {
  const layout = new dagre.graphlib.Graph({ multigraph: true })
  layout.setGraph({ rankdir: 'TB', ranksep: 34, nodesep: 16, marginx: 6, marginy: 6 })
  layout.setDefaultEdgeLabel(() => ({}))
  for (const { uid, type } of activities) {
    layout.setNode(uid, { ...(type === ActivityType.ACTIVITY ? UNIT : MOLECULE) })
  }
  for (const { uid, sourceId, targetId } of edges) layout.setEdge(sourceId, targetId, {}, uid)
  dagre.layout(layout)
  return {
    width: layout.graph().width ?? 0,
    height: layout.graph().height ?? 0,
    boxes: activities.map(box => ({ box, ...layout.node(box.uid) })),
    lines: edges.map(({ uid, id, sourceId, targetId }) => ({
      uid,
      color: getEdgeColor(id).line,
      points: layout.edge({ v: sourceId, w: targetId, name: uid }).points,
    })),
  }
}

interface ModelSketchProps {
  graph: JoinedGraph
  /** What open models have too, drawn in gold. */
  sharedUids: Set<string>
  className?: string
}

/** A small drawing of one model, to see its form. */
const ModelSketch: React.FC<ModelSketchProps> = ({ graph, sharedUids, className = '' }) => {
  const id = useId()
  const { width, height, boxes, lines } = useMemo(() => arrange(graph), [graph])
  const colors = [...new Set(lines.map(({ color }) => color))]

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      // A small model is not blown up.
      style={{ maxWidth: width * 1.15 }}
      className={`mx-auto block w-full ${className}`}
      role="img"
      aria-label="Drawing of the model"
    >
      <defs>
        {colors.map((color, index) => (
          <marker
            key={color}
            id={`${id}-${index}`}
            viewBox="0 0 8 8"
            refX="7"
            refY="4"
            markerWidth="5"
            markerHeight="5"
            orient="auto"
          >
            <path d="M0 0 8 4 0 8Z" fill={color} />
          </marker>
        ))}
      </defs>
      {lines.map(({ uid, color, points }) => (
        <polyline
          key={uid}
          points={points.map(({ x, y }) => `${x},${y}`).join(' ')}
          fill="none"
          stroke={color}
          strokeWidth="1.75"
          markerEnd={`url(#${id}-${colors.indexOf(color)})`}
        />
      ))}
      {boxes.map(({ box, x, y, width, height }) => {
        const isUnit = box.type === ActivityType.ACTIVITY
        const isShared = box.activities.some(({ uid }) => sharedUids.has(uid))
        return (
          <g key={box.uid} transform={`translate(${x - width / 2} ${y - height / 2})`}>
            <title>{getBoxLabel(box)}</title>
            <rect
              width={width}
              height={height}
              rx="6"
              strokeWidth={isShared ? 2.5 : 1.25}
              {...(isShared
                ? PLAIN_SHARED_COLOR
                : isUnit
                  ? PLAIN_UNIT_COLOR
                  : PLAIN_MOLECULE_COLOR)}
            />
            <text
              x={width / 2}
              y={height / 2}
              dy="0.35em"
              textAnchor="middle"
              fontSize={isUnit ? 14 : 12}
              fontWeight={isUnit ? 700 : 400}
              fill={INK_COLOR}
            >
              {shorten(splitName(getBoxLabel(box)).name)}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export default ModelSketch
