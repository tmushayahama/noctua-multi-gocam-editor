import type React from 'react'
import { ActionIcon, Button } from '@mantine/core'
import { IoClose } from 'react-icons/io5'
import type { Activity } from '@/features/gocam/models/cam'
import TermSearch from '@/features/search/components/TermSearch'
import type { TermDraft } from '../models/draft'
import { isComplex, SLOTS } from '../models/slots'
import {
  createTerm,
  getEnabler,
  hasEvidenceQuestion,
  setEvidenceChoice,
  setTerm,
  updateDraft,
} from '../services/draftServices'
import EvidenceEditor, { EvidenceChoiceField } from './EvidenceEditor'

interface TermRowProps {
  term: TermDraft
  draft: TermDraft
  original: Activity | null
  /** Terms that another unit uses too. */
  sharedUids: Set<string>
  errors: Map<string, string>
  onChange: (draft: TermDraft) => void
}

/** A term with its evidence, and what is attached to it. */
const TermRow: React.FC<TermRowProps> = ({ term, ...form }) => {
  const { draft, original, sharedUids, errors, onChange } = form
  const { uid, slot, relation, children } = term
  const { label, rootTypeIds, excludedRootTypeIds } = SLOTS[slot]
  const isRoot = uid === draft.uid
  const isShared = sharedUids.has(uid)
  // Noctua keeps the evidence for the function on its enabler, so it is shown with the function.
  const stated = slot === 'function' ? getEnabler(draft) : slot === 'enabler' ? undefined : term
  const update = (target: string, change: Partial<TermDraft>) =>
    onChange(updateDraft(draft, target, current => ({ ...current, ...change })))

  const addable = isShared
    ? []
    : SLOTS[slot].children.filter(child => {
        if (child === 'enabler') return false
        if (slot === 'enabler' && !(term.term && isComplex(term.term))) return false
        return SLOTS[child].isRepeatable || !children.some(({ slot }) => slot === child)
      })

  return (
    <>
      <section className="flex flex-col gap-1.5 rounded-lg border border-line p-3">
        <div className="flex items-end gap-2">
          {rootTypeIds.length > 0 ? (
            <TermSearch
              label={`${label}${term.isComplement ? ' (NOT)' : ''}`}
              className="flex-1"
              value={term.term}
              onChange={value => onChange(setTerm(draft, uid, value))}
              rootTypeIds={rootTypeIds}
              excludedRootTypeIds={excludedRootTypeIds}
              disabled={isShared}
              error={term.term ? undefined : errors.get(uid)}
            />
          ) : (
            <p className="flex-1 text-sm">
              <span className="text-ink-soft">{relation?.label}</span> {term.term?.label}
            </p>
          )}
          {!isRoot && slot !== 'enabler' && (
            <ActionIcon
              variant="subtle"
              color="gray"
              onClick={() => onChange(updateDraft(draft, uid, () => null))}
              aria-label={`Remove ${label.toLowerCase()}`}
            >
              <IoClose />
            </ActionIcon>
          )}
        </div>
        {isShared && (
          <p className="text-xs text-ink-soft">
            Another unit of this model uses the same term, so it can only be removed here.
          </p>
        )}
        {stated && hasEvidenceQuestion(stated, draft, original) && (
          <EvidenceChoiceField
            value={stated.evidenceChoice}
            onChange={choice => onChange(setEvidenceChoice(draft, stated.uid, choice, original))}
          />
        )}
        {stated && (
          <EvidenceEditor
            evidence={stated.evidence}
            onChange={evidence => update(stated.uid, { evidence })}
            error={stated.term ? errors.get(stated.uid) : undefined}
          />
        )}
        {addable.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {addable.map(child => (
              <Button
                key={child}
                size="compact-xs"
                variant="default"
                onClick={() => update(uid, { children: [...children, createTerm(child)] })}
              >
                Add {SLOTS[child].label.toLowerCase()}
              </Button>
            ))}
          </div>
        )}
      </section>
      {children.length > 0 && (
        <div className={isRoot ? 'flex flex-col gap-2' : 'ml-6 flex flex-col gap-2'}>
          {children.map(child => (
            <TermRow key={child.uid} term={child} {...form} />
          ))}
        </div>
      )}
    </>
  )
}

export default TermRow
