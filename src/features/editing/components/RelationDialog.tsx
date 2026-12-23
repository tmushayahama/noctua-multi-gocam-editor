import type React from 'react'
import { useState } from 'react'
import { Button, SegmentedControl, Select } from '@mantine/core'
import type { Activity, Edge, GraphModel } from '@/features/gocam/models/cam'
import { getTermLabel } from '@/features/gocam/services/unitFields'
import { useSave } from '../hooks/useSave'
import type { EvidenceChoice } from '../models/draft'
import type { RelationOption } from '../models/relationOptions'
import { getRelationOptions } from '../models/relationOptions'
import { createEvidence, toEvidenceDraft } from '../services/draftServices'
import { getRelationOperations, isSameEvidence } from '../services/operations'
import { getEvidenceError } from '../services/validation'
import EditFrame from './EditFrame'
import EvidenceEditor, { EvidenceChoiceField } from './EvidenceEditor'

const getName = ({ enabledBy, rootNode }: Activity) => getTermLabel(enabledBy ?? rootNode)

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
}

/** Add or change a relation between two units or molecules of one model. */
const RelationDialog: React.FC<RelationDialogProps> = ({
  models,
  sourceUids,
  targetUids,
  edge,
}) => {
  const [original] = useState(edge)
  const [chosenId, setChosenId] = useState(models[0].id)
  const model = models.find(({ id }) => id === chosenId) ?? models[0]
  const find = (uids: string[]) => model.activities.find(({ uid }) => uids.includes(uid))!
  const ends = [find(sourceUids), find(targetUids)]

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
  const { save, isSaving, errorMessage } = useSave()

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

  const relationError = relation ? null : 'Choose a relation.'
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
    if (!relation || evidenceError) return
    const { id, sourceId, targetId } = relation
    save(model, getRelationOperations(model.id, relation, evidence, original), () => [
      `${sourceId}|${id}|${targetId}`,
    ])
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
    >
      <div className="flex items-center gap-3 text-sm">
        <span>
          From <b>{getName(source)}</b> to <b>{getName(target)}</b>
        </span>
        <Button size="compact-xs" variant="default" onClick={() => setIsSwapped(!isSwapped)}>
          Swap direction
        </Button>
      </div>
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
        {option && <span className="pb-1.5 text-sm text-gray-600">{option.label}</span>}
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
