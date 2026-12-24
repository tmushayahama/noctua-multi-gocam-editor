import type React from 'react'
import { getBlobPath } from '../graph/blobs'
import {
  getModelBead,
  getModelColor,
  INK_COLOR,
  MOLECULE_COLOR,
  UNIT_COLOR,
  UNIT_EDGE_COLOR,
} from '../graph/colors'

/** A cell for each of three models. They touch where they have the same proteins. */
const CELLS = [
  { x: 0, y: 34, width: 300, height: 270, nucleus: [62, 92] },
  { x: 268, y: 0, width: 312, height: 250, nucleus: [150, 58] },
  { x: 214, y: 232, width: 330, height: 218, nucleus: [178, 96] },
]
const HEAD = 9

/** Proteins of one model: where they are, and their size. */
const OWN = [
  [168, 72, 44],
  [196, 214, 40],
  [96, 226, 36],
  [352, 46, 40],
  [330, 146, 46],
  [500, 166, 42],
  [286, 296, 40],
  [300, 372, 46],
  [474, 398, 36],
]
/** Those that two models have, on both membranes, with the models. */
const SHARED: { x: number; y: number; size: number; models: number[] }[] = [
  { x: 247, y: 104, size: 74, models: [0, 1] },
  { x: 224, y: 226, size: 78, models: [0, 1, 2] },
  { x: 392, y: 206, size: 72, models: [1, 2] },
]
const MOLECULES = [
  [176, 152, 9],
  [152, 262, 7],
  [404, 36, 8],
  [448, 172, 9],
  [534, 84, 7],
  [360, 330, 8],
  [366, 412, 7],
]

const ModelCellPicture: React.FC<{ index: number }> = ({ index }) => {
  const { x, y, width, height, nucleus } = CELLS[index]
  const getPath = (inset: number) =>
    getBlobPath(`cell ${index}`, { width, height, depth: 22, radius: 125, inset })
  const color = getModelBead(index)
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={getPath(5)} fill={getModelColor(index, 92)} />
      <path d={getPath(13)} stroke={getModelColor(index, 80)} strokeWidth="15" />
      {[5, 21].map(inset => (
        <path
          key={inset}
          d={getPath(inset)}
          stroke={color}
          strokeWidth={HEAD}
          strokeDasharray={`0 ${HEAD + 1.5}`}
          strokeLinecap="round"
        />
      ))}
      <g transform={`translate(${nucleus.join(' ')})`}>
        <path
          d={getBlobPath(`nucleus ${index}`, { width: 92, height: 84, depth: 8, radius: 44 })}
          fill={getModelColor(index, 78)}
          stroke={color}
          strokeWidth="4"
          strokeDasharray="13 5"
        />
        <circle cx="54" cy="36" r="13" fill={color} fillOpacity="0.7" />
      </g>
    </g>
  )
}

interface ProteinPictureProps {
  name: string
  x: number
  y: number
  size: number
}

const ProteinPicture: React.FC<ProteinPictureProps> = ({ name, x, y, size }) => (
  <g transform={`translate(${x} ${y})`}>
    <path
      d={getBlobPath(name, { width: size, height: size, depth: size / 5, radius: size / 2.3 })}
      fill={UNIT_COLOR}
      stroke={UNIT_EDGE_COLOR}
      strokeWidth="2.5"
    />
    <ellipse
      cx={size * 0.38}
      cy={size * 0.29}
      rx={size * 0.17}
      ry={size * 0.08}
      fill="white"
      fillOpacity="0.6"
    />
  </g>
)

/** What there is to see before a model is open. */
const EmptyGraph: React.FC = () => (
  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-6 p-6 text-center">
    <svg
      viewBox="-6 -6 598 466"
      className="max-h-[56%] w-full max-w-[38rem]"
      fill="none"
      aria-hidden="true"
    >
      {CELLS.map(({ x }, index) => (
        <ModelCellPicture key={x} index={index} />
      ))}
      {MOLECULES.map(([x, y, r]) => (
        <circle key={`${x} ${y}`} cx={x} cy={y} r={r} strokeWidth="2" {...MOLECULE_COLOR} />
      ))}
      {OWN.map(([x, y, size]) => (
        <ProteinPicture key={`${x} ${y}`} name={`own ${x}`} x={x} y={y} size={size} />
      ))}
      {SHARED.map(({ x, y, size, models }) => (
        <g key={x}>
          <ProteinPicture name={`shared ${x}`} x={x} y={y} size={size} />
          {models.map((model, index) => (
            <circle
              key={model}
              cx={x + size / 2 + (index - (models.length - 1) / 2) * 19}
              cy={y + size * 0.62}
              r="8"
              fill={getModelBead(model)}
              stroke="white"
              strokeWidth="2.5"
            />
          ))}
        </g>
      ))}
    </svg>
    <div className="max-w-2xl">
      <h2 className="text-4xl leading-tight font-bold" style={{ color: INK_COLOR }}>
        See where your models meet
      </h2>
      <p className="mx-auto mt-3 max-w-lg text-base leading-relaxed text-ink">
        Paste the IDs of some GO-CAM models on the left. They are drawn as one graph, and a unit
        that several models have becomes one protein.
      </p>
    </div>
  </div>
)

export default EmptyGraph
