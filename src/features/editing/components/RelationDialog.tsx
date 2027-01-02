import type React from 'react'
import { useState } from 'react'
import { Button, SegmentedControl, Select } from '@mantine/core'
import { showToast } from '@/@noctua.core/components/toast/toastSlice'
import { useAppDispatch } from '@/app/hooks'
import type { Activity, Edge, GraphModel } from '@/features/gocam/models/cam'
import { getCopyDifference, getCopyName } from '@/features/gocam/services/copies'
import { getTermLabel } from '@/features/gocam/services/unitFields'
import { useSave } from '../hooks/useSave'
import type { EvidenceChoice } from '../models/draft'
import type { RelationOption } from '../models/relationOptions'
import { getRelationOptions } from '../models/relationOptions'
import { createEvidence, getEvidenceContent, toEvidenceDraft } from '../services/draftServices'
import type { EdgeKey } from '../services/operations'
import { getRelationOperations, isSameEvidence } from '../services/operations'
import { getEvidenceError } from '../services/validation'
import EditFrame from './EditFrame'
import EvidenceEditor, { EvidenceChoiceField } from './EvidenceEditor'

const getName = ({ enabledBy, rootNode }: Activity) => getTermLabel(enabledBy ?? rootNode)

const getCopyLabel = (units: Activity[], uid: string) => {
  const difference = getCopyDifference(units, uid)
  return `${getCopyName(units, uid)}${difference && ` (${difference})`}`
}

/** The option that this relation is, and whether it reads from its target to its source. */
const findOption = (edge: Edge, source: Activity, target: Activity) => {
  const matches = (options: RelationOption[], isReversed: boolean) =>
    options.find(option => option.id === edge.id && Boolean(option.isReversed) === isReversed)
  return {
    forward: matches(getRelationOptions(source.type, target.type), false),
    backward: matches(getRelationOptions(target.type, source.type), true),
  }
}

interface RelationDialogProps {
  /** The models that have both ends. */
  models: GraphModel[]
  sourceUids: string[]
  targetUids: string[]
  /** Null for a new relation. */
  edge: Edge | null
  /** For when the relation is not what the form started from any more. */
  onRestart?: () => void
}

/** Add or change a relation between two units or molecules of one model. */
const RelationDialog: React.FC<RelationDialogProps> = ({
  models,
  sourceUids,
  targetUids,
  edge,
  onRestart,
}) => {
  const dispatch = useAppDispatch()
  const [original] = useState(edge)
  const [chosenId, setChosenId] = useState(models[0].id)
  const model = models.find(({ id }) => id === chosenId) ?? models[0]
  // The model can have copies of a unit, and then the curator says which.
  const [chosenUids, setChosenUids] = useState<(string | null)[]>([null, null])
  const units = [sourceUids, targetUids].map(uids =>
    uids.flatMap(uid => model.activities.find(activity => activity.uid === uid) ?? [])
  )
  const choose = (choices: Activity[], end: number) =>
    choices.find(({ uid }) => uid === chosenUids[end]) ?? choices[0]
  const first = choose(units[0], 0)
  // Not the same copy at both ends, unless it is a relation of a unit to itself.
  const others = units[1].filter(({ uid }) => uid !== first.uid)
  const choices = [units[0], others.length > 0 ? others : units[1]]
  const ends = [first, choose(choices[1], 1)]

  const [initial] = useState(() => {
    const { forward, backward } = original ? findOption(original, ends[0], ends[1]) : {}
    return { option: forward ?? backward, isSwapped: !forward && backward !== undefined }
  })
  const [isSwapped, setIsSwapped] = useState(initial.isSwapped)
  const [kind, setKind] = useState(initial.option?.kind ?? null)
  const [effect, setEffect] = useState(initial.option?.effect ?? 'Positive')
  const [directness, setDirectness] = useState(initial.option?.directness ?? 'Direct')
  const [evidence, setEvidence] = useState(
    () => original?.evidence.map(toEvidenceDraft) ?? [createEvidence()]
  )
  const [evidenceChoice, setEvidenceChoice] = useState<EvidenceChoice | null>(null)
  const [isChecked, setIsChecked] = useState(false)
  const { save, isSaving, errorMessage, clearError } = useSave()

  const [source, target] = isSwapped ? [ends[1], ends[0]] : ends
  const options = getRelationOptions(source.type, target.type)
  const ofKind = options.filter(option => option.kind === kind)
  const option = ofKind.find(
    option =>
      (option.effect ?? effect) === effect && (option.directness ?? directness) === directness
  )
  // A relation this form doesn't have stays what it is until another one is chosen.
  const isUntouched = !option && original !== null && isSwapped === initial.isSwapped
  const [from, to] = option?.isReversed ? [target, source] : [source, target]
  const changed = option && { id: option.id, sourceId: from.uid, targetId: to.uid }
  const relation = changed ?? (isUntouched ? original : null)
  const isChanged =
    original !== null &&
    (relation?.id !== original.id ||
      relation.sourceId !== original.sourceId ||
      relation.targetId !== original.targetId)
  const hasQuestion = isChanged && original.evidence.length > 0

  const isThereAlready = ({ id, sourceId, targetId }: EdgeKey) =>
    model.edges.some(
      edge => edge.id === id && edge.sourceId === sourceId && edge.targetId === targetId
    )
  const relationError = !relation
    ? 'Choose a relation.'
    : (isChanged || !original) && isThereAlready(relation)
      ? 'These two have this relation already.'
      : null
  const newEvidence = evidence.filter(
    draft =>
      !isSameEvidence(
        draft,
        original?.evidence.find(({ uid }) => uid === draft.uid)
      )
  )
  const evidenceError =
    hasQuestion && !evidenceChoice
      ? 'Keep or replace the evidence.'
      : evidence.length === 0 || newEvidence.length > 0
        ? getEvidenceError(newEvidence)
        : null

  const handleSave = () => {
    setIsChecked(true)
    if (!relation || relationError || evidenceError) return
    const { id, sourceId, targetId } = relation
    save(model, getRelationOperations(model.id, relation, evidence, original), () => [
      `${sourceId}|${id}|${targetId}`,
    ])
  }

  const handleReload = ({ edges }: GraphModel) => {
    clearError()
    const current = edges.find(({ uid }) => uid === original?.uid)
    if (!original || !current) return
    if (getEvidenceContent(current) === getEvidenceContent(original)) return
    dispatch(
      showToast({
        message: 'This relation was changed in Noctua, so the form starts again.',
        severity: 'warning',
        duration: 8000,
      })
    )
    onRestart?.()
  }

  return (
    <EditFrame
      title={original ? 'Edit relation' : 'Add relation'}
      model={model}
      models={original ? undefined : models}
      onChooseModel={setChosenId}
      onSave={handleSave}
      isSaving={isSaving}
      errorMessage={errorMessage}
      onReload={handleReload}
    >
      <div className="flex items-center gap-3 text-sm">
        <span>
          From <b>{getName(source)}</b> to <b>{getName(target)}</b>
        </span>
        <Button size="compact-xs" variant="default" onClick={() => setIsSwapped(!isSwapped)}>
          Swap direction
        </Button>
      </div>
      {(isSwapped ? [1, 0] : [0, 1]).map(
        (end, index) =>
          units[end].length > 1 && (
            <Select
              key={end}
              size="xs"
              label={`${index === 0 ? 'From' : 'To'} which ${getName(ends[end])}`}
              description="This model has it more than once"
              data={choices[end].map(({ uid }) => ({
                value: uid,
                label: getCopyLabel(units[end], uid),
              }))}
              value={ends[end].uid}
              onChange={uid =>
                setChosenUids(current => current.map((old, i) => (i === end ? uid : old)))
              }
              allowDeselect={false}
            />
          )
      )}
      {original && !initial.option && (
        <p className="text-sm">
          The relation is <b>{original.label}</b>, which can be replaced but not chosen again here.
        </p>
      )}
      <div className="flex flex-wrap items-end gap-3">
        <Select
          size="xs"
          label="Relation"
          placeholder="Choose a relation"
          data={[...new Set(options.map(option => option.kind))]}
          value={ofKind.length > 0 ? kind : null}
          onChange={setKind}
          allowDeselect={false}
          error={isChecked && relationError}
        />
        {ofKind.some(option => option.effect) && (
          <SegmentedControl
            size="xs"
            aria-label="Effect"
            data={['Positive', 'Negative']}
            value={effect}
            onChange={setEffect}
          />
        )}
        {ofKind.some(option => option.directness) && (
          <SegmentedControl
            size="xs"
            aria-label="Directness"
            data={['Direct', 'Indirect']}
            value={directness}
            onChange={setDirectness}
          />
        )}
        {option && <span className="pb-1.5 text-sm text-ink-soft">{option.label}</span>}
      </div>
      {hasQuestion && (
        <EvidenceChoiceField
          value={evidenceChoice}
          onChange={choice => {
            setEvidenceChoice(choice)
            setEvidence(
              choice === 'keep' ? original.evidence.map(toEvidenceDraft) : [createEvidence()]
            )
          }}
        />
      )}
      <EvidenceEditor
        evidence={evidence}
        onChange={setEvidence}
        error={(isChecked && evidenceError) || undefined}
      />
    </EditFrame>
  )
}

export default RelationDialog
