import type React from 'react'
import { useState } from 'react'
import { Button, Checkbox, SegmentedControl } from '@mantine/core'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import SimpleDialog from '@/@noctua.core/components/dialog/SimpleDialog'
import { useReloadModel } from '@/features/gocam/hooks/useReloadModel'
import type { Activity, GraphModel, Term } from '@/features/gocam/models/cam'
import { getTermLabel } from '@/features/gocam/services/unitFields'
import { selectChangedModelIds } from '@/features/gocam/slices/changesSlice'
import TermSearch from '@/features/search/components/TermSearch'
import { getSaveErrorMessage } from '../hooks/useSave'
import type { EvidenceChoice } from '../models/draft'
import { SLOTS } from '../models/slots'
import type { BulkSlot, ModelPlan } from '../services/bulkPlan'
import {
  BULK_SLOTS,
  getChangedUnits,
  getPlanOperations,
  MAX_UNITS,
  planChange,
} from '../services/bulkPlan'
import { createEvidence } from '../services/draftServices'
import { getEvidenceError } from '../services/validation'
import { closeEditDialog } from '../slices/editSlice'
import type { SaveError } from '../slices/saveApiSlice'
import { useSaveModelMutation } from '../slices/saveApiSlice'
import { CHANGED_MESSAGE, GroupNotice } from './EditFrame'
import EvidenceEditor, { EvidenceChoiceField } from './EvidenceEditor'

interface SaveResult {
  status: 'Waiting' | 'Saving...' | 'Saved' | 'Failed'
  message?: string
}

const STATUS_COLORS: Partial<Record<SaveResult['status'], string>> = {
  Saved: 'text-green-700',
  Failed: 'text-red-700',
}

const getName = ({ enabledBy, rootNode }: Activity) =>
  `${enabledBy ? getTermLabel(enabledBy) : ''} ${getTermLabel(rootNode)}`

interface ChangeTermDialogProps {
  activities: Activity[]
  models: GraphModel[]
}

/** Change one term of many units, saved one model at a time. */
const ChangeTermDialog: React.FC<ChangeTermDialogProps> = props => {
  const dispatch = useAppDispatch()
  const changedModelIds = useAppSelector(selectChangedModelIds)
  // As they were when the dialog opened. Saving gives new ones, which have the term already.
  const [{ activities, models }, setStart] = useState(props)
  const reloadModel = useReloadModel()
  const [slot, setSlot] = useState<BulkSlot>('process')
  const [term, setTerm] = useState<Term | null>(null)
  const [evidenceChoice, setEvidenceChoice] = useState<EvidenceChoice | null>(null)
  const [evidence, setEvidence] = useState(() => [createEvidence()])
  const [excludedIds, setExcludedIds] = useState<string[]>([])
  const [isChecked, setIsChecked] = useState(false)
  const [results, setResults] = useState<Partial<Record<string, SaveResult>>>({})
  const [saveModel] = useSaveModelMutation()

  const plans = term ? planChange(activities, models, slot, term) : []
  const listed = models.filter(({ id }) => activities.some(({ modelId }) => modelId === id))
  const getProblem = (plan: ModelPlan) => {
    if (changedModelIds.includes(plan.model.id)) return CHANGED_MESSAGE
    if (getChangedUnits(plan).length > MAX_UNITS) {
      return `Select at most ${MAX_UNITS} units of this model.`
    }
    return null
  }
  const savable = plans.filter(
    plan =>
      !excludedIds.includes(plan.model.id) && getChangedUnits(plan).length > 0 && !getProblem(plan)
  )
  const units = savable.flatMap(getChangedUnits)
  const hasQuestion = units.some(({ hasEvidence }) => hasEvidence)
  const isEvidenceNeeded =
    units.some(({ hasEvidence }) => !hasEvidence) || (hasQuestion && evidenceChoice === 'replace')
  const questionError = hasQuestion && !evidenceChoice ? 'Keep or replace the evidence.' : undefined
  const evidenceError = (isEvidenceNeeded && getEvidenceError(evidence)) || undefined

  const statuses = Object.values(results).map(result => result?.status)
  const isStarted = statuses.length > 0
  const isSaving = statuses.some(status => status === 'Waiting' || status === 'Saving...')
  const failed = plans.filter(({ model }) => results[model.id]?.status === 'Failed')

  const reload = async (modelId: string) => {
    const fresh = await reloadModel(modelId)
    if (!fresh) return
    setStart(current => ({
      models: current.models.map(model => (model.id === modelId ? fresh : model)),
      activities: current.activities.flatMap(unit =>
        unit.modelId === modelId
          ? (fresh.activities.find(({ uid }) => uid === unit.uid) ?? [])
          : unit
      ),
    }))
  }
  const run = async (chosen: ModelPlan[]) => {
    const setResult = (modelId: string, result: SaveResult) =>
      setResults(current => ({ ...current, [modelId]: result }))
    for (const { model } of chosen) setResult(model.id, { status: 'Waiting' })
    for (const plan of chosen) {
      const modelId = plan.model.id
      // Someone can change a model while the ones before it are saved.
      const isChanged = dispatch((_, getState) =>
        selectChangedModelIds(getState()).includes(modelId)
      )
      if (isChanged) {
        setResult(modelId, { status: 'Failed', message: CHANGED_MESSAGE })
        continue
      }
      setResult(modelId, { status: 'Saving...' })
      const operations = getPlanOperations(plan, slot, term!, evidenceChoice, evidence)
      const { error } = await saveModel({ modelId, operations })
      setResult(
        modelId,
        error
          ? { status: 'Failed', message: getSaveErrorMessage(error as SaveError) }
          : { status: 'Saved' }
      )
    }
  }
  const handleSave = () => {
    setIsChecked(true)
    if (!questionError && !evidenceError) run(savable)
  }
  const close = () => {
    if (!isSaving) dispatch(closeEditDialog())
  }

  return (
    <SimpleDialog open onClose={close} title="Change a term" size="md" tall preventBackdropClose>
      <div className="flex flex-col gap-3 p-4">
        <fieldset disabled={isStarted} className="flex flex-col gap-3">
          <SegmentedControl
            size="xs"
            aria-label="Term to change"
            className="self-start"
            disabled={isStarted}
            data={BULK_SLOTS.map(value => ({ value, label: SLOTS[value].label }))}
            value={slot}
            onChange={value => {
              setSlot(value as BulkSlot)
              setTerm(null)
              setEvidenceChoice(null)
            }}
          />
          <TermSearch
            key={slot}
            label={`New ${SLOTS[slot].label.toLowerCase()}`}
            value={term}
            onChange={setTerm}
            rootTypeIds={SLOTS[slot].rootTypeIds}
            excludedRootTypeIds={SLOTS[slot].excludedRootTypeIds}
            disabled={isStarted}
          />
          {hasQuestion && (
            <EvidenceChoiceField value={evidenceChoice} onChange={setEvidenceChoice} />
          )}
          {isChecked && questionError && <p className="text-xs text-red-700">{questionError}</p>}
          {isEvidenceNeeded && (
            <div>
              <p className="text-xs text-ink-soft">
                {evidenceChoice === 'replace'
                  ? 'Evidence for the new term'
                  : 'Evidence for the units that have none for this term'}
              </p>
              <EvidenceEditor
                evidence={evidence}
                onChange={setEvidence}
                error={isChecked ? evidenceError : undefined}
              />
            </div>
          )}
        </fieldset>
        <h3 className="text-sm font-bold">Models ({listed.length})</h3>
        <ul className="flex flex-col gap-2">
          {listed.map(model => {
            const plan = plans.find(plan => plan.model.id === model.id)
            const problem = !isStarted && plan && getProblem(plan)
            const result = results[model.id]
            return (
              <li
                key={model.id}
                className="flex flex-col gap-2 rounded-lg border border-line p-3 text-sm"
              >
                <div className="flex items-start gap-3">
                  <Checkbox
                    size="xs"
                    className="flex-1"
                    label={model.title || model.id}
                    checked={!excludedIds.includes(model.id)}
                    onChange={() =>
                      setExcludedIds(current =>
                        current.includes(model.id)
                          ? current.filter(id => id !== model.id)
                          : [...current, model.id]
                      )
                    }
                    disabled={isStarted}
                  />
                  {result && (
                    <span className={STATUS_COLORS[result.status] ?? 'text-ink-soft'}>
                      {result.status}
                    </span>
                  )}
                </div>
                {result?.message && <p className="text-xs text-red-700">{result.message}</p>}
                {problem && <p className="text-xs text-red-700">{problem}</p>}
                {!isSaving && changedModelIds.includes(model.id) && (
                  <Button
                    size="compact-xs"
                    variant="default"
                    className="self-start"
                    onClick={() => reload(model.id)}
                  >
                    Reload
                  </Button>
                )}
                {!isStarted && <GroupNotice model={model} />}
                <ul className="pl-6 text-xs empty:hidden">
                  {plan?.units.map(unit => (
                    <li key={unit.activity.uid}>
                      {getName(unit.activity)}:{' '}
                      {unit.skipReason !== undefined ? (
                        <span className="text-ink-soft">Skipped. {unit.skipReason}</span>
                      ) : (
                        <>
                          {unit.oldTerm?.term?.label ?? 'none'} → <b>{term!.label}</b>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              </li>
            )
          })}
        </ul>
      </div>
      <div className="sticky bottom-0 z-10 flex items-center justify-end gap-2 border-t border-line bg-white px-4 py-3">
        {isStarted && !isSaving && (
          <span className="mr-auto text-sm" role="status">
            {statuses.length - failed.length} saved, {failed.length} failed
          </span>
        )}
        <Button variant="outline" onClick={close} disabled={isSaving}>
          {isStarted ? 'Close' : 'Cancel'}
        </Button>
        {!isStarted || isSaving ? (
          <Button onClick={handleSave} loading={isSaving} disabled={savable.length === 0}>
            Save {savable.length === 1 ? '1 model' : `${savable.length} models`}
          </Button>
        ) : (
          failed.length > 0 && <Button onClick={() => run(failed)}>Retry failed</Button>
        )}
      </div>
    </SimpleDialog>
  )
}

export default ChangeTermDialog
