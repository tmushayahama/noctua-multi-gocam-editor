import type React from 'react'
import { ModelBeads, ModelLine, UnitName } from '@/features/gocam/components/ModelColors'
import type { Activity, GraphModel } from '@/features/gocam/models/cam'
import { getModelIds } from '@/features/gocam/services/copies'
import type { ProteinLink } from '@/features/gocam/services/proteinLinks'
import { getTermLabel } from '@/features/gocam/services/unitFields'
import { PROTEIN_LINK_COLOR } from '../graph/colors'
import { DetailRow } from './DetailParts'

interface SideProps {
  title: string
  units: Activity[]
  models: GraphModel[]
}

/** One end of the link: what the unit is, and its models. */
const Side: React.FC<SideProps> = ({ title, units, models }) => {
  const modelIds = getModelIds(units)
  const [{ enabledBy, rootNode }] = units
  return (
    <DetailRow label={title}>
      <div className="flex flex-col gap-2">
        <div>
          <p className="font-medium">
            <UnitName label={getTermLabel(enabledBy ?? rootNode)} />
          </p>
          <p>{[...new Set(units.map(unit => getTermLabel(unit.rootNode)))].join(', ')}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-soft">
            <ModelBeads modelIds={modelIds} />
            {modelIds.length === 1 ? '1 model' : `${modelIds.length} models`}
          </p>
        </div>
        {modelIds.map(modelId => (
          <ModelLine key={modelId} modelId={modelId} models={models} />
        ))}
      </div>
    </DetailRow>
  )
}

interface ProteinLinkDetailsProps {
  link: ProteinLink
  models: GraphModel[]
}

/** Which unit has the protein as input, and where it is active. */
const ProteinLinkDetails: React.FC<ProteinLinkDetailsProps> = ({ link, models }) => (
  <div className="flex flex-col gap-4">
    <h3
      className="border-l-4 pl-3 font-display text-xl leading-tight font-bold break-words"
      style={{ borderColor: PROTEIN_LINK_COLOR.line }}
    >
      <UnitName label={getTermLabel(link.protein)} />
    </h3>
    <p className="text-xs leading-relaxed text-ink-soft">
      A protein link: an input in one model and active in another. It is not in any model, so it
      can't be edited.
    </p>
    <div>
      <Side title="Input of" units={link.users} models={models} />
      <Side title="Active as" units={link.active} models={models} />
    </div>
  </div>
)

export default ProteinLinkDetails
