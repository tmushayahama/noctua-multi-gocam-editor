import type React from 'react'
import { Button } from '@mantine/core'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { ENVIRONMENT } from '@/@noctua.core/data/constants'
import { parameterize } from '@/features/auth/authServices'
import { selectBaristaToken } from '@/features/auth/slices/authSlice'
import { ModelActions } from '@/features/editing/components/EditActions'
import type { Activity, GraphModel } from '@/features/gocam/models/cam'
import { ActivityType } from '@/features/gocam/models/cam'
import { getCopyDifference, getCopyName, getModelIds } from '@/features/gocam/services/copies'
import { getDisagreement } from '@/features/gocam/services/joinChecks'
import type { JoinedActivity } from '@/features/gocam/services/joinServices'
import { getBoxLabel } from '@/features/gocam/services/joinServices'
import type { FieldValue, UnitField } from '@/features/gocam/services/unitFields'
import {
  getTermKey,
  getTermLabel,
  getUnitFields,
  UNIT_FIELDS,
} from '@/features/gocam/services/unitFields'
import { splitBox } from '../slices/viewSlice'
import EvidenceList from './EvidenceList'

/** What one unit of the box says about a term. */
interface Statement extends FieldValue {
  activity: Activity
}

/** A term of the box, with what each unit that gives it says about it. */
interface TermGroup {
  key: string
  value: FieldValue
  statements: Statement[]
}

const groupByTerm = (box: JoinedActivity, field: UnitField): TermGroup[] => {
  const groups = new Map<string, TermGroup>()
  const values = box.activities.flatMap(activity =>
    getUnitFields(activity)[field].map((value): Statement => ({ ...value, activity }))
  )
  for (const value of values) {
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
  const dispatch = useAppDispatch()
  const baristaToken = useAppSelector(selectBaristaToken)
  const modelIds = getModelIds(box.activities)
  const modelCount = modelIds.length
  const isMolecule = box.type === ActivityType.MOLECULE
  const getTitle = (modelId: string) => models.find(({ id }) => id === modelId)?.title || modelId
  const getEditorUrl = (modelId: string) =>
    `${ENVIRONMENT.workbenchUrl}noctua-visual-pathway-editor?${parameterize({
      model_id: modelId,
      barista_token: baristaToken,
    })}`
  /** The model, and which of its copies when it has several. */
  const getUnitName = ({ modelId, uid }: Activity) =>
    [getTitle(modelId), getCopyName(box.activities, uid)].filter(Boolean).join(', ')

  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-base font-bold break-words">{getBoxLabel(box)}</h3>
      {!isMolecule && modelCount > 1 && (
        <Button
          size="compact-xs"
          variant="default"
          className="self-start"
          onClick={() => dispatch(splitBox(box.activities.map(({ uid }) => uid)))}
        >
          Split this box (this view only)
        </Button>
      )}
      <section>
        <h4 className="text-xs font-bold text-gray-600">
          {modelCount === 1 ? '1 model' : `${modelCount} models`}
        </h4>
        <ul>
          {modelIds.map(modelId => (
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
              {box.activities.map(activity => {
                if (activity.modelId !== modelId) return null
                const { uid } = activity
                const copyName = getCopyName(box.activities, uid)
                return (
                  <div key={uid} className={copyName && 'mt-1 border-l-2 border-gray-200 pl-2'}>
                    {copyName && (
                      <p className="text-xs">
                        <b className="capitalize">{copyName}</b>{' '}
                        {getCopyDifference(box.activities, uid)}
                      </p>
                    )}
                    <ModelActions
                      modelId={modelId}
                      where={getUnitName(activity)}
                      uid={uid}
                      item="Unit"
                    />
                  </div>
                )
              })}
            </li>
          ))}
        </ul>
      </section>
      {(Object.keys(UNIT_FIELDS) as UnitField[]).map(field => {
        // The chemical of a molecule is its name, which is the heading.
        if (isMolecule && field === 'function') return null
        const terms = groupByTerm(box, field)
        const disagreement = getDisagreement(box, field)
        const isMissingCell = field === 'cellType' && !isMolecule && terms.length === 0
        if (terms.length === 0 && !isMissingCell) return null
        return (
          <section key={field}>
            <h4 className="flex items-center gap-2 text-xs font-bold text-gray-600">
              {UNIT_FIELDS[field]}
              {disagreement && (
                <span className="rounded border border-amber-300 bg-amber-100 px-1 font-normal text-amber-900">
                  {disagreement}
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
                      ({getModelIds(statements.map(({ activity }) => activity)).length} of{' '}
                      {modelCount})
                    </span>
                  )}
                </summary>
                <div className="flex flex-col gap-2 border-l-2 border-gray-200 py-1 pl-2">
                  <div className="text-xs text-gray-600">{value.node.id}</div>
                  {statements.map(({ node, edge, activity }) => (
                    <div key={edge?.uid ?? node.uid}>
                      {box.activities.length > 1 && (
                        <div className="text-xs">{getUnitName(activity)}</div>
                      )}
                      <EvidenceList evidence={edge?.evidence ?? []} />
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
