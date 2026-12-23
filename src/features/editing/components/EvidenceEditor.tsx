import type React from 'react'
import { ActionIcon, Button, Radio, TextInput } from '@mantine/core'
import { IoClose } from 'react-icons/io5'
import { RootTypes } from '@/features/gocam/models/cam'
import TermSearch from '@/features/search/components/TermSearch'
import type { EvidenceChoice, EvidenceDraft } from '../models/draft'
import { createEvidence } from '../services/draftServices'

interface EvidenceChoiceFieldProps {
  value: EvidenceChoice | null
  onChange: (choice: EvidenceChoice) => void
}

/** The question about evidence that was given for something that has been changed. */
export const EvidenceChoiceField: React.FC<EvidenceChoiceFieldProps> = ({ value, onChange }) => (
  <Radio.Group
    size="xs"
    label="The evidence was given for the old term. Keep it?"
    value={value}
    onChange={choice => onChange(choice as EvidenceChoice)}
    className="rounded border border-amber-300 bg-amber-50 px-2 py-1"
  >
    <div className="flex gap-4 py-1">
      <Radio size="xs" value="keep" label="Keep evidence" />
      <Radio size="xs" value="replace" label="Replace evidence" />
    </div>
  </Radio.Group>
)

interface EvidenceEditorProps {
  evidence: EvidenceDraft[]
  onChange: (evidence: EvidenceDraft[]) => void
  error?: string
}

const EvidenceEditor: React.FC<EvidenceEditorProps> = ({ evidence, onChange, error }) => {
  const update = (uid: string, change: Partial<EvidenceDraft>) =>
    onChange(evidence.map(item => (item.uid === uid ? { ...item, ...change } : item)))

  return (
    <div className="flex flex-col gap-1">
      {evidence.map(({ uid, code, reference, with: withFrom }) => (
        <div key={uid} className="flex items-end gap-2">
          <TermSearch
            label="Evidence"
            className="min-w-0 flex-1"
            value={code}
            onChange={({ id, label }) => update(uid, { code: { id, label } })}
            rootTypeIds={[RootTypes.EVIDENCE]}
          />
          <TextInput
            size="xs"
            label="Reference"
            placeholder="PMID:12345"
            className="w-36"
            value={reference}
            onChange={event => update(uid, { reference: event.currentTarget.value })}
          />
          <TextInput
            size="xs"
            label="With"
            placeholder="UniProtKB:P08100"
            className="w-40"
            value={withFrom}
            onChange={event => update(uid, { with: event.currentTarget.value })}
          />
          <ActionIcon
            variant="subtle"
            color="gray"
            onClick={() => onChange(evidence.filter(item => item.uid !== uid))}
            aria-label="Remove evidence"
          >
            <IoClose />
          </ActionIcon>
        </div>
      ))}
      {error && <p className="text-xs text-red-700">{error}</p>}
      <Button
        size="compact-xs"
        variant="subtle"
        className="self-start"
        onClick={() => onChange([...evidence, createEvidence()])}
      >
        Add evidence
      </Button>
    </div>
  )
}

export default EvidenceEditor
