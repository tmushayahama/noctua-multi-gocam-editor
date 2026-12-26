import type React from 'react'
import { Button } from '@mantine/core'
import { useAppDispatch } from '@/app/hooks'
import { openPicker } from '@/features/gocam/slices/modelDialogsSlice'
import { INK_COLOR, NEUTRAL_COLOR, PLAIN_UNIT_COLOR } from '../graph/colors'

const RADIUS = 132
/** Three models. In the middle they overlap. */
const MODELS = [
  { id: 'left', x: 196, y: 146, className: 'fill-primary-200/45' },
  { id: 'right', x: 372, y: 146, className: 'fill-primary-300/35' },
  { id: 'bottom', x: 284, y: 290, className: 'fill-primary-100/80' },
]

/** Units, with those that several models have in gold. */
const UNITS = [
  { x: 128, y: 84, size: 40 },
  { x: 110, y: 176, size: 46 },
  { x: 444, y: 82, size: 44 },
  { x: 462, y: 172, size: 40 },
  { x: 232, y: 368, size: 42 },
  { x: 336, y: 374, size: 40 },
  { x: 284, y: 92, size: 54, isShared: true },
  { x: 206, y: 236, size: 50, isShared: true },
  { x: 362, y: 236, size: 50, isShared: true },
  { x: 284, y: 196, size: 60, isShared: true },
]
/** From one unit to another. */
const ARROWS = [
  [0, 6],
  [1, 7],
  [6, 2],
  [3, 8],
  [6, 9],
  [7, 4],
  [9, 8],
  [8, 5],
]

/** Between the edges of two units. */
const getArrowPath = ([from, to]: number[]) => {
  const [a, b] = [UNITS[from], UNITS[to]]
  const length = Math.hypot(b.x - a.x, b.y - a.y)
  const [dx, dy] = [(b.x - a.x) / length, (b.y - a.y) / length]
  const [start, end] = [a.size / 2 + 4, b.size / 2 + 11]
  return `M${a.x + dx * start} ${a.y + dy * start}L${b.x - dx * end} ${b.y - dy * end}`
}

/** What there is to see before a model is open. */
const EmptyGraph: React.FC = () => {
  const dispatch = useAppDispatch()
  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-6 p-6 text-center">
      <svg
        viewBox="56 6 456 424"
        className="max-h-[52%] w-full max-w-[31rem]"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          {MODELS.map(({ id, x, y }) => (
            <clipPath key={id} id={`empty-${id}`}>
              <circle cx={x} cy={y} r={RADIUS} />
            </clipPath>
          ))}
          <marker
            id="empty-arrow"
            viewBox="0 0 8 8"
            refX="3"
            refY="4"
            markerWidth="5"
            orient="auto"
          >
            <path d="M0 0L8 4L0 8Z" fill={NEUTRAL_COLOR.line} />
          </marker>
        </defs>
        {MODELS.map(({ id, x, y, className }) => (
          <circle key={id} cx={x} cy={y} r={RADIUS} className={className} />
        ))}
        {MODELS.map(({ id }, index) => {
          const { x, y } = MODELS[(index + 1) % MODELS.length]
          return (
            <g key={id} clipPath={`url(#empty-${id})`}>
              <circle cx={x} cy={y} r={RADIUS} className="fill-accent-200" />
            </g>
          )
        })}
        {MODELS.map(({ id, x, y }) => (
          <circle
            key={id}
            cx={x}
            cy={y}
            r={RADIUS}
            className="stroke-primary-400"
            strokeWidth="2"
          />
        ))}
        {ARROWS.map(arrow => (
          <path
            key={arrow.join()}
            d={getArrowPath(arrow)}
            stroke={NEUTRAL_COLOR.line}
            strokeWidth="2.2"
            markerEnd="url(#empty-arrow)"
          />
        ))}
        {UNITS.map(({ x, y, size, isShared }) => (
          <rect
            key={`${x} ${y}`}
            x={x - size / 2}
            y={y - size / 3}
            width={size}
            height={(size * 2) / 3}
            rx="6"
            strokeWidth="2"
            {...(isShared ? { className: 'fill-accent-400 stroke-accent-700' } : PLAIN_UNIT_COLOR)}
          />
        ))}
      </svg>
      <div className="max-w-2xl">
        <h2 className="text-4xl leading-tight font-bold" style={{ color: INK_COLOR }}>
          See where your models meet
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-base leading-relaxed text-ink">
          Open GO-CAM models together. They are drawn as one graph, and a unit that several models
          have becomes one gold box.
        </p>
        <div className="pointer-events-auto mt-5 flex justify-center gap-2.5">
          <Button size="sm" onClick={() => dispatch(openPicker('search'))}>
            Find models
          </Button>
          <Button size="sm" variant="default" onClick={() => dispatch(openPicker('lists'))}>
            Saved lists
          </Button>
        </div>
      </div>
    </div>
  )
}

export default EmptyGraph
