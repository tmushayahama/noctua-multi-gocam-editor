import type React from 'react'
import { getProteinPath } from '@/features/pathway/graph/blobs'
import {
  getModelBead,
  MEMBRANE_COLOR,
  MOLECULE_COLOR,
  OUTSIDE_COLOR,
  UNIT_COLOR,
} from '@/features/pathway/graph/colors'

const WIDTH = 4000
const WAVE = `M0 0Q90 -9 180 0T${Array.from({ length: 22 }, (_, index) => `${360 + index * 180} 0`).join('T')}`

/** Where each is along the membrane, in percent, and how wide and high. */
const PROTEINS = [
  { name: 'channel', left: 21, color: UNIT_COLOR, width: 34, height: 46 },
  { name: 'receptor', left: 38, color: getModelBead(1), width: 26, height: 40 },
  { name: 'pump', left: 55, color: MOLECULE_COLOR.fill, width: 38, height: 42 },
  { name: 'transporter', left: 71, color: getModelBead(0), width: 28, height: 44 },
  { name: 'exchanger', left: 86, color: UNIT_COLOR, width: 40, height: 40 },
]

/** The lower edge of the header: a cell membrane, with the page inside the cell. */
const Membrane: React.FC = () => (
  <div
    className="pointer-events-none absolute inset-x-0 top-full h-9 overflow-x-clip"
    aria-hidden="true"
  >
    <svg className="absolute top-0 left-0" width={WIDTH} height="40" fill="none">
      <path d={`${WAVE}V-20H0Z`} transform="translate(0 12)" fill={OUTSIDE_COLOR.base} />
      <g strokeLinecap="round">
        <path d={WAVE} transform="translate(0 14)" stroke={MEMBRANE_COLOR.tail} strokeWidth="17" />
        {[5, 23].map(y => (
          <path
            key={y}
            d={WAVE}
            transform={`translate(0 ${y})`}
            stroke={MEMBRANE_COLOR.head}
            strokeWidth="9"
            strokeDasharray="0 10.5"
          />
        ))}
      </g>
    </svg>
    {PROTEINS.map(({ name, left, color, width, height }, index) => (
      <svg
        key={name}
        className="membrane-protein absolute -top-1.5"
        style={{ left: `${left}%`, animationDelay: `${index * -9}s` }}
        width={width}
        height={height}
        viewBox="-4 -4 108 108"
        preserveAspectRatio="none"
      >
        <path d={getProteinPath(name)} fill={color} stroke="rgb(18 48 47 / 45%)" strokeWidth="5" />
        <ellipse cx="38" cy="26" rx="16" ry="8" fill="white" fillOpacity="0.5" />
      </svg>
    ))}
  </div>
)

export default Membrane
