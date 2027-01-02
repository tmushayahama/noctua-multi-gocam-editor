import type { Activity } from '@/features/gocam/models/cam'
import type { EvidenceDraft, TermDraft } from '../models/draft'
import { getAllTerms, getEdge, hasEvidenceQuestion, isStatementChanged } from './draftServices'
import { isSameEvidence, splitReferences } from './operations'

const REFERENCE_DATABASES = ['PMID', 'DOI', 'GO_REF']

const isReference = (value: string) => {
  const [database, id] = value.trim().split(/:(.*)/)
  return REFERENCE_DATABASES.includes(database) && Boolean(id)
}

const isIdentifierList = (value: string) =>
  value.split(/[,|]/).every(identifier => /^[^:\s]+:\S+$/.test(identifier.trim()))

const isBlank = ({ code, reference, with: withFrom }: EvidenceDraft) =>
  !code && !reference && !withFrom

/** What is wrong with the evidence given, or null. */
export const getEvidenceError = (evidence: EvidenceDraft[]): string | null => {
  if (evidence.length === 0 || evidence.some(({ code }) => !code)) return 'Choose an evidence code.'
  if (evidence.some(({ reference }) => !splitReferences(reference).every(isReference))) {
    return 'Add a reference such as PMID:12345.'
  }
  if (evidence.some(({ with: withFrom }) => withFrom.trim() && !isIdentifierList(withFrom))) {
    return 'Write "with" as IDs such as UniProtKB:P08100, separated by commas.'
  }
  return null
}

/** What has to be fixed before saving, by the uid of the term it is about. */
export function getDraftErrors(draft: TermDraft, original: Activity | null): Map<string, string> {
  const errors = new Map<string, string>()
  for (const term of getAllTerms(draft)) {
    if (!term.term) {
      errors.set(term.uid, 'Choose a term.')
      continue
    }
    if (!term.relation) continue
    if (hasEvidenceQuestion(term, draft, original) && !term.evidenceChoice) {
      errors.set(term.uid, 'Keep or replace the evidence.')
      continue
    }
    // Molecules are stated without evidence, and so is where they are.
    if (draft.slot === 'chemical' && term.evidence.every(isBlank)) continue

    const originalEvidence = getEdge(original, term.uid)?.evidence ?? []
    // Older models have terms without evidence. That is no reason to refuse another change.
    const wasWithout = !isStatementChanged(term, draft, original) && originalEvidence.length === 0
    const changed = term.evidence.filter(
      evidence =>
        !isSameEvidence(
          evidence,
          originalEvidence.find(({ uid }) => uid === evidence.uid)
        )
    )
    const isMissing = term.evidence.length === 0 && !wasWithout
    const error = isMissing || changed.length > 0 ? getEvidenceError(changed) : null
    if (error) errors.set(term.uid, error)
  }
  return errors
}
