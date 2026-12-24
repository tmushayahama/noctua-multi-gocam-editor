import type React from 'react'
import type { GraphModel } from '@/features/gocam/models/cam'
import type { ChemicalEnd, ChemicalLink } from '@/features/gocam/services/chemicalLinks'
import { getModelIds } from '@/features/gocam/services/copies'
import { getTermLabel } from '@/features/gocam/services/unitFields'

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
    <section>
      <h4 className="text-xs font-bold text-gray-600">{title}</h4>
      {[...groups].map(([name, group]) => {
        const modelIds = getModelIds(group.map(({ unit }) => unit))
        return (
          <details key={name} className="py-0.5 text-sm">
            <summary className="cursor-pointer break-words">
              {name}{' '}
              <span className="text-xs text-gray-600">
                {modelIds.length === 1 ? '1 model' : `${modelIds.length} models`}
              </span>
            </summary>
            <ul className="border-l-2 border-gray-200 pl-2 text-xs">
              {modelIds.map(modelId => (
                <li key={modelId} className="py-0.5 break-words">
                  {models.find(({ id }) => id === modelId)?.title || modelId}
                </li>
              ))}
            </ul>
          </details>
        )
      })}
    </section>
  )
}

interface ChemicalLinkDetailsProps {
  link: ChemicalLink
  models: GraphModel[]
}

/** Who makes a chemical and who uses it. */
const ChemicalLinkDetails: React.FC<ChemicalLinkDetailsProps> = ({ link, models }) => (
  <div className="flex flex-col gap-4">
    <h3 className="text-base font-bold break-words">
      {getTermLabel(link.chemical)} in {getTermLabel(link.location)}
    </h3>
    <p className="text-xs text-gray-600">
      A chemical link: made in one model and used in another. It is not in any model, so it can't be
      edited.
    </p>
    <EndList title="Made by" ends={link.made} models={models} />
    <EndList title="Used by" ends={link.used} models={models} />
  </div>
)

export default ChemicalLinkDetails
