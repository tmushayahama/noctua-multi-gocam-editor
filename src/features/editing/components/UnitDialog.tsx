import type React from 'react'
import { useMemo, useState } from 'react'
import { showToast } from '@/@noctua.core/components/toast/toastSlice'
import { useAppDispatch } from '@/app/hooks'
import type { Activity, GraphModel } from '@/features/gocam/models/cam'
import { ActivityType } from '@/features/gocam/models/cam'
import { useGraphOptions } from '@/features/pathway/hooks/useGraphOptions'
import { useSave } from '../hooks/useSave'
import {
  createDraft,
  createNewDraft,
  getSharedUids,
  getUnitContent,
  removeEmptyTerms,
  toActivity,
} from '../services/draftServices'
import { getJoinEffect } from '../services/joinEffect'
import { getUnitOperations } from '../services/operations'
import { getDraftErrors } from '../services/validation'
import EditFrame, { Notice } from './EditFrame'
import TermRow from './TermRow'

interface UnitDialogProps {
  type: ActivityType
  /** Null for a new one. */
  activity: Activity | null
  models: GraphModel[]
  /** For when the unit is not what the form started from any more. */
  onRestart?: () => void
}

/** Add or change one unit or molecule. */
const UnitDialog: React.FC<UnitDialogProps> = ({ type, activity, models, onRestart }) => {
  const dispatch = useAppDispatch()
  // As it was when the dialog opened, which is what the form is compared with.
  const [original] = useState(activity)
  const [draft, setDraft] = useState(() =>
    original ? createDraft(original) : createNewDraft(type)
  )
  const [chosenId, setChosenId] = useState(models.length === 1 ? models[0].id : null)
  const [isChecked, setIsChecked] = useState(false)
  const { save, isSaving, errorMessage, clearError } = useSave()
  const { joinRule } = useGraphOptions()

  const model = models.find(({ id }) => id === (original?.modelId ?? chosenId)) ?? null
  const filled = useMemo(() => removeEmptyTerms(draft), [draft])
  const errors = useMemo(
    () => (isChecked ? getDraftErrors(filled, original) : new Map<string, string>()),
    [isChecked, filled, original]
  )
  const sharedUids = useMemo(
    () => (original && model ? getSharedUids(model, original) : new Set<string>()),
    [original, model]
  )
  const effect = useMemo(
    () =>
      model && getJoinEffect(models, joinRule, original, toActivity(filled, model.id, original)),
    [models, model, joinRule, original, filled]
  )

  const handleSave = () => {
    setIsChecked(true)
    if (!model || getDraftErrors(filled, original).size > 0) return
    const uids = new Set(model.activities.map(({ uid }) => uid))
    save(model, getUnitOperations(filled, original, model), saved =>
      original
        ? [original.uid]
        : saved.activities.filter(({ uid }) => !uids.has(uid)).map(({ uid }) => uid)
    )
  }

  // What was filled in still fits when the change was somewhere else in the model.
  const handleReload = ({ activities }: GraphModel) => {
    clearError()
    const current = activities.find(({ uid }) => uid === original?.uid)
    if (!original || !current || getUnitContent(current) === getUnitContent(original)) return
    dispatch(
      showToast({
        message: `This ${name} was changed in Noctua, so the form starts again.`,
        severity: 'warning',
        duration: 8000,
      })
    )
    onRestart?.()
  }

  const getTitles = (modelIds: string[]) => (
    <ul className="list-disc pl-5">
      {modelIds.map(id => (
        <li key={id}>{models.find(model => model.id === id)?.title || id}</li>
      ))}
    </ul>
  )
  const count = (modelIds: string[]) =>
    modelIds.length === 1 ? '1 model' : `${modelIds.length} models`
  const name = type === ActivityType.MOLECULE ? 'molecule' : 'unit'

  return (
    <EditFrame
      title={`${original ? 'Edit' : 'Add'} ${name}`}
      model={model}
      models={original ? undefined : models}
      onChooseModel={setChosenId}
      onSave={handleSave}
      isSaving={isSaving}
      errorMessage={errorMessage}
      onReload={handleReload}
    >
      {effect?.isNewCopy && (
        <Notice>This model already has this {name}. Both will be drawn as one box.</Notice>
      )}
      {effect && effect.leftModelIds.length > 0 && (
        <Notice>
          This {name} will no longer be shared with {count(effect.leftModelIds)}:
          {getTitles(effect.leftModelIds)}
        </Notice>
      )}
      {effect && effect.joinedModelIds.length > 0 && (
        <Notice>
          This {name} will be shared with {count(effect.joinedModelIds)}:
          {getTitles(effect.joinedModelIds)}
        </Notice>
      )}
      <TermRow
        term={draft}
        draft={draft}
        original={original}
        sharedUids={sharedUids}
        errors={errors}
        onChange={setDraft}
      />
    </EditFrame>
  )
}

export default UnitDialog
