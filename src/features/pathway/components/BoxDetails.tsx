import type React from 'react'
import { Button } from '@mantine/core'
import { TbExternalLink } from 'react-icons/tb'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { ENVIRONMENT } from '@/@noctua.core/data/constants'
import { parameterize } from '@/features/auth/authServices'
import { selectBaristaToken } from '@/features/auth/slices/authSlice'
import { ModelActions, SelectionActions } from '@/features/editing/components/EditActions'
import { ModelLine, ModelBeads, UnitName } from '@/features/gocam/components/ModelColors'
import type { Activity, GraphModel } from '@/features/gocam/models/cam'
import { ActivityType } from '@/features/gocam/models/cam'
import { getCopyDifference, getCopyName, getModelIds } from '@/features/gocam/services/copies'
import {
  getDisagreement,
  getPartsNote,
  hasUnknownFunction,
} from '@/features/gocam/services/joinChecks'
import type { JoinedActivity } from '@/features/gocam/services/joinServices'
import { getBoxLabel } from '@/features/gocam/services/joinServices'
import type { FieldValue, UnitField } from '@/features/gocam/services/unitFields'
import {
  getTermKey,
  getTermLabel,
  getUnitFields,
  UNIT_FIELDS,
} from '@/features/gocam/services/unitFields'
import { getCrowdImage } from '../graph/blobs'
import type { DrawnGraph } from '../graph/camCanvas'
import { INSIDE_COLOR } from '../graph/colors'
import { useGraphOptions } from '../hooks/useGraphOptions'
import { splitBox } from '../slices/viewSlice'
import { Molecule, Protein } from './CellShapes'
import { Badge, DetailRow, Disclosure } from './DetailParts'
import EvidenceList from './EvidenceList'
import { FlowSection } from './FlowSection'

const INSIDE = getCrowdImage(INSIDE_COLOR.crowd)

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
  graph: DrawnGraph
  models: GraphModel[]
  /** Bring boxes into view without selecting them. */
  onLook: (uids: string[]) => void
}

/** The models behind a box, and what each of them says. */
const BoxDetails: React.FC<BoxDetailsProps> = ({ box, graph, models, onLook }) => {
  const dispatch = useAppDispatch()
  const { view } = useGraphOptions()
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
      <header
        className="-mx-5 -mt-5 flex items-center gap-4 px-5 py-5"
        style={{
          backgroundColor: INSIDE_COLOR.base,
          backgroundImage: view === 'cell' ? INSIDE : 'none',
        }}
      >
        {isMolecule ? (
          <Molecule className={view === 'cell' ? 'h-18 w-18' : 'h-11 w-11'} />
        ) : (
          <Protein
            label={getBoxLabel(box)}
            isShared={modelCount > 1}
            className={view === 'cell' ? 'h-18 w-18' : 'h-11 w-11'}
          />
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <h3
            className={`font-display leading-tight font-bold break-words ${getBoxLabel(box).length > 24 ? 'text-lg' : 'text-3xl'}`}
          >
            <UnitName label={getBoxLabel(box)} />
          </h3>
          <p className="flex flex-wrap items-center gap-2 text-[13px]">
            <ModelBeads modelIds={modelIds} />
            <span>{modelCount === 1 ? '1 model' : `${modelCount} models`}</span>
          </p>
        </div>
      </header>
      <SelectionActions boxes={[box]} />
      <FlowSection box={box} graph={graph} onLook={onLook} />
      <div>
        {(Object.keys(UNIT_FIELDS) as UnitField[]).map(field => {
          // The chemical of a molecule is its name, which is the heading.
          if (isMolecule && field === 'function') return null
          const terms = groupByTerm(box, field)
          const partsNote = field === 'components' ? getPartsNote(box) : null
          const disagreement = partsNote ?? getDisagreement(box, field)
          const isMissingCell = field === 'cellType' && !isMolecule && terms.length === 0
          if (terms.length === 0 && !isMissingCell && !partsNote) return null
          return (
            <DetailRow
              key={field}
              label={
                <>
                  {UNIT_FIELDS[field]}
                  {disagreement && <Badge tone="warning">{disagreement}</Badge>}
                  {field === 'function' && hasUnknownFunction(box) && (
                    <Badge tone="warning">Function unknown</Badge>
                  )}
                </>
              }
            >
              {terms.length === 0 && <p className="text-ink-soft">None given</p>}
              {terms.map(({ key, value, statements }) => {
                const statedBy = getModelIds(statements.map(({ activity }) => activity))
                return (
                  <Disclosure
                    key={key}
                    summary={
                      <>
                        {field === 'other' && (
                          <span className="text-xs text-ink-soft">{value.edge?.label} </span>
                        )}
                        {getTermLabel(value.node)}
                        {statedBy.length < modelCount && (
                          <span className="flex items-center gap-1.5 text-xs text-ink-soft">
                            <ModelBeads modelIds={statedBy} among={modelIds} />({statedBy.length} of{' '}
                            {modelCount})
                          </span>
                        )}
                      </>
                    }
                  >
                    <div>{value.node.id}</div>
                    {statements.map(({ node, edge, activity }) => (
                      <div key={edge?.uid ?? node.uid}>
                        {box.activities.length > 1 && (
                          <div className="text-ink">{getUnitName(activity)}</div>
                        )}
                        <EvidenceList evidence={edge?.evidence ?? []} />
                      </div>
                    ))}
                  </Disclosure>
                )
              })}
            </DetailRow>
          )
        })}
      </div>
      <section>
        <h3 className="mb-3 font-display text-lg font-bold">
          {modelCount === 1 ? 'In this model' : 'In these models'}
        </h3>
        <ul className="flex flex-col gap-3">
          {modelIds.map(modelId => (
            <li key={modelId}>
              <ModelLine modelId={modelId} models={models}>
                {box.activities.map(activity => {
                  if (activity.modelId !== modelId) return null
                  const { uid } = activity
                  const copyName = getCopyName(box.activities, uid)
                  return (
                    <div key={uid} className="mt-1">
                      {copyName && (
                        <p className="mb-1 text-xs">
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
                <a
                  className="mt-1 inline-flex items-center gap-1 text-xs"
                  href={getEditorUrl(modelId)}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open in Visual Pathway Editor
                  <TbExternalLink aria-hidden="true" />
                </a>
              </ModelLine>
            </li>
          ))}
        </ul>
      </section>
      {!isMolecule && modelCount > 1 && (
        <Button
          variant="default"
          onClick={() => dispatch(splitBox(box.activities.map(({ uid }) => uid)))}
        >
          Split this box (this view only)
        </Button>
      )}
    </div>
  )
}

export default BoxDetails
