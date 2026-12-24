import type React from 'react'
import { ModelLine, ModelBeads, UnitName } from '@/features/gocam/components/ModelColors'
import type { GraphModel } from '@/features/gocam/models/cam'
import type { ChemicalEnd, ChemicalLink } from '@/features/gocam/services/chemicalLinks'
import { getModelIds } from '@/features/gocam/services/copies'
import { getTermLabel } from '@/features/gocam/services/unitFields'
import { CHEMICAL_LINK_COLOR } from '../graph/colors'
import { DetailRow, Disclosure } from './DetailParts'

interface EndListProps {
  title: string
  ends: ChemicalEnd[]
  models: GraphModel[]
}

/** The units that make or use the chemical, each with its models. */
const EndList: React.FC<EndListProps> = ({ title, ends, models }) => {
  const groups = new Map<string, ChemicalEnd[]>()
  for (const end of ends) {
    const { unit, role } = end
    const name = getTermLabel(unit.enabledBy ?? unit.rootNode)
    const key = role === 'made' ? name : `${name} (${role})`
    groups.set(key, [...(groups.get(key) ?? []), end])
  }
  return (
    <DetailRow label={title}>
      {[...groups].map(([name, group]) => {
        const modelIds = getModelIds(group.map(({ unit }) => unit))
        return (
          <Disclosure
            key={name}
            summary={
              <>
                <UnitName label={name} />
                <span className="flex items-center gap-1.5 text-xs text-ink-soft">
                  <ModelBeads modelIds={modelIds} />
                  {modelIds.length === 1 ? '1 model' : `${modelIds.length} models`}
                </span>
              </>
            }
          >
            {modelIds.map(modelId => (
              <ModelLine key={modelId} modelId={modelId} models={models} />
            ))}
          </Disclosure>
        )
      })}
    </DetailRow>
  )
}

interface ChemicalLinkDetailsProps {
  link: ChemicalLink
  models: GraphModel[]
}

/** Who makes a chemical and who uses it. */
const ChemicalLinkDetails: React.FC<ChemicalLinkDetailsProps> = ({ link, models }) => (
  <div className="flex flex-col gap-4">
    <h3
      className="border-l-4 pl-3 font-display text-xl leading-tight font-bold break-words"
      style={{ borderColor: CHEMICAL_LINK_COLOR.line }}
    >
      {getTermLabel(link.chemical)} in {getTermLabel(link.location)}
    </h3>
    <p className="text-xs leading-relaxed text-ink-soft">
      A chemical link: made in one model and used in another. It is not in any model, so it can't be
      edited.
    </p>
    <div>
      <EndList title="Made by" ends={link.made} models={models} />
      <EndList title="Used by" ends={link.used} models={models} />
    </div>
  </div>
)

export default ChemicalLinkDetails
