import type React from 'react'
import { useAppSelector } from '@/app/hooks'
import { ENVIRONMENT } from '@/@noctua.core/data/constants'
import { parameterize } from '@/features/auth/authServices'
import { selectBaristaToken } from '@/features/auth/slices/authSlice'
import type { Evidence, GraphModel } from '@/features/gocam/models/cam'
import { ActivityType } from '@/features/gocam/models/cam'
import { modelsDiffer } from '@/features/gocam/services/joinChecks'
import type { JoinedActivity } from '@/features/gocam/services/joinServices'
import { getBoxLabel } from '@/features/gocam/services/joinServices'
import type { FieldValue, UnitField } from '@/features/gocam/services/unitFields'
import {
  getTermKey,
  getTermLabel,
  getUnitFields,
  UNIT_FIELDS,
} from '@/features/gocam/services/unitFields'

const getReferenceUrl = (reference: string): string | null => {
  const [database, ...rest] = reference.split(':')
  const id = rest.join(':')
  if (database === 'PMID') return `https://pubmed.ncbi.nlm.nih.gov/${id}`
  if (database === 'DOI') return `https://doi.org/${id}`
  return null
}

const EvidenceItem: React.FC<{ evidence: Evidence }> = ({ evidence }) => {
  const url = getReferenceUrl(evidence.reference)
  return (
    <div className="text-xs text-gray-600">
      {evidence.label}{' '}
      {url ? (
        <a className="underline" href={url} target="_blank" rel="noreferrer">
          {evidence.reference}
        </a>
      ) : (
        evidence.reference
      )}
      {evidence.with && ` with ${evidence.with}`}
    </div>
  )
}

/** A term of the box, with what each model that gives it says about it. */
interface TermGroup {
  key: string
  value: FieldValue
  statements: FieldValue[]
}

const groupByTerm = (box: JoinedActivity, field: UnitField): TermGroup[] => {
  const groups = new Map<string, TermGroup>()
  for (const value of box.activities.flatMap(activity => getUnitFields(activity)[field])) {
    const key = `${field === 'other' ? value.edge?.id : ''} ${getTermKey(value.node)}`
    const group = groups.get(key)
    if (group) group.statements.push(value)
    else groups.set(key, { key, value, statements: [value] })
  }
  return [...groups.values()]
}

interface BoxDetailsProps {
  box: JoinedActivity
  models: GraphModel[]
}

/** The models behind a box, and what each of them says. */
const BoxDetails: React.FC<BoxDetailsProps> = ({ box, models }) => {
  const baristaToken = useAppSelector(selectBaristaToken)
  const modelCount = box.activities.length
  const isMolecule = box.type === ActivityType.MOLECULE
  const getTitle = (modelId: string) => models.find(({ id }) => id === modelId)?.title || modelId
  const getEditorUrl = (modelId: string) =>
    `${ENVIRONMENT.workbenchUrl}noctua-visual-pathway-editor?${parameterize({
      model_id: modelId,
      barista_token: baristaToken,
    })}`

  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-base font-bold break-words">{getBoxLabel(box)}</h3>
      <section>
        <h4 className="text-xs font-bold text-gray-600">
          {modelCount === 1 ? '1 model' : `${modelCount} models`}
        </h4>
        <ul>
          {box.activities.map(({ modelId }) => (
            <li key={modelId} className="border-b border-gray-100 py-1 text-sm">
              {getTitle(modelId)}
              <a
                className="block text-xs underline"
                href={getEditorUrl(modelId)}
                target="_blank"
                rel="noreferrer"
              >
                Open in Visual Pathway Editor
              </a>
            </li>
          ))}
        </ul>
      </section>
      {(Object.keys(UNIT_FIELDS) as UnitField[]).map(field => {
        // The chemical of a molecule is its name, which is the heading.
        if (isMolecule && field === 'function') return null
        const terms = groupByTerm(box, field)
        const isMissingCell = field === 'cellType' && !isMolecule && terms.length === 0
        if (terms.length === 0 && !isMissingCell) return null
        return (
          <section key={field}>
            <h4 className="flex items-center gap-2 text-xs font-bold text-gray-600">
              {UNIT_FIELDS[field]}
              {modelsDiffer(box, field) && (
                <span className="rounded border border-amber-300 bg-amber-100 px-1 font-normal text-amber-900">
                  Models differ
                </span>
              )}
            </h4>
            {isMissingCell && <p className="text-sm">None given</p>}
            {terms.map(({ key, value, statements }) => (
              <details key={key} className="py-0.5 text-sm">
                <summary className="cursor-pointer">
                  {field === 'other' && (
                    <span className="text-xs text-gray-600">{value.edge?.label} </span>
                  )}
                  {getTermLabel(value.node)}
                  {modelCount > 1 && (
                    <span className="text-xs text-gray-600">
                      {' '}
                      ({statements.length} of {modelCount})
                    </span>
                  )}
                </summary>
                <div className="flex flex-col gap-2 border-l-2 border-gray-200 py-1 pl-2">
                  <div className="text-xs text-gray-600">{value.node.id}</div>
                  {statements.map(({ node, edge }) => (
                    <div key={edge?.uid ?? node.uid}>
                      {modelCount > 1 && <div className="text-xs">{getTitle(node.modelId)}</div>}
                      {edge?.evidence.length ? (
                        edge.evidence.map(evidence => (
                          <EvidenceItem key={evidence.uid} evidence={evidence} />
                        ))
                      ) : (
                        <div className="text-xs text-gray-600">No evidence</div>
                      )}
                    </div>
                  ))}
                </div>
              </details>
            ))}
          </section>
        )
      })}
    </div>
  )
}

export default BoxDetails
