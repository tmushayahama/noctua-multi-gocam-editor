import type React from 'react'
import { splitName } from '@/features/gocam/services/names'
import { getProteinPath } from '../graph/blobs'
import { MOLECULE_COLOR, UNIT_COLOR, UNIT_EDGE_COLOR } from '../graph/colors'

/** A unit as in the graph, small. Each enabler has a shape of its own. */
export const Protein: React.FC<{ label: string; className?: string }> = ({
  label,
  className = 'h-7 w-7',
}) => (
  <svg viewBox="-3 -3 106 106" className={`shrink-0 ${className}`} aria-hidden="true">
    <path
      d={getProteinPath(splitName(label).name)}
      fill={UNIT_COLOR}
      stroke={UNIT_EDGE_COLOR}
      strokeWidth="5"
    />
    <ellipse cx="38" cy="29" rx="17" ry="8" fill="white" fillOpacity="0.6" />
  </svg>
)

/** A small molecule as in the graph. */
export const Molecule: React.FC<{ className?: string }> = ({ className = 'h-7 w-7' }) => (
  <svg viewBox="0 0 100 100" className={`shrink-0 ${className}`} aria-hidden="true">
    <circle cx="50" cy="50" r="44" strokeWidth="5" {...MOLECULE_COLOR} />
    <ellipse
      cx="37"
      cy="28"
      rx="17"
      ry="8"
      transform="rotate(-24 37 28)"
      fill="white"
      fillOpacity="0.8"
    />
  </svg>
)
