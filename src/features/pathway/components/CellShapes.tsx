import type React from 'react'
import { splitName } from '@/features/gocam/services/names'
import { getProteinPath } from '../graph/blobs'
import {
  MOLECULE_COLOR,
  PLAIN_MOLECULE_COLOR,
  PLAIN_SHARED_COLOR,
  PLAIN_UNIT_COLOR,
  UNIT_COLOR,
  UNIT_EDGE_COLOR,
} from '../graph/colors'
import { useGraphOptions } from '../hooks/useGraphOptions'

interface ShapeProps {
  className?: string
}

interface ProteinProps extends ShapeProps {
  label: string
  isShared?: boolean
}

/** A unit as in the graph, small: a plain box, or in the cell drawing the shape of its enabler. */
export const Protein: React.FC<ProteinProps> = ({ label, isShared, className = 'h-7 w-7' }) => {
  const { view } = useGraphOptions()
  return (
    <svg viewBox="-3 -3 106 106" className={`shrink-0 ${className}`} aria-hidden="true">
      {view === 'cell' ? (
        <>
          <path
            d={getProteinPath(splitName(label).name)}
            fill={UNIT_COLOR}
            stroke={UNIT_EDGE_COLOR}
            strokeWidth="5"
          />
          <ellipse cx="38" cy="29" rx="17" ry="8" fill="white" fillOpacity="0.6" />
        </>
      ) : (
        <rect
          y="20"
          width="100"
          height="60"
          rx="12"
          strokeWidth="6"
          {...(isShared ? PLAIN_SHARED_COLOR : PLAIN_UNIT_COLOR)}
        />
      )}
    </svg>
  )
}

/** A small molecule as in the graph. */
export const Molecule: React.FC<ShapeProps> = ({ className = 'h-7 w-7' }) => {
  const { view } = useGraphOptions()
  return (
    <svg viewBox="0 0 100 100" className={`shrink-0 ${className}`} aria-hidden="true">
      {view === 'cell' ? (
        <>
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
        </>
      ) : (
        <rect
          x="6"
          y="26"
          width="88"
          height="48"
          rx="12"
          strokeWidth="6"
          {...PLAIN_MOLECULE_COLOR}
        />
      )}
    </svg>
  )
}
