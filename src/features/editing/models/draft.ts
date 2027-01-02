import type { Entity, Term } from '@/features/gocam/models/cam'
import type { SlotId } from './slots'

export interface EvidenceDraft {
  uid: string
  code: Entity | null
  reference: string
  with: string
}

/** The answer to whether evidence given for the old term still holds for the new one. */
export type EvidenceChoice = 'keep' | 'replace'

/** A term of a unit while it is being edited, with everything attached to it. */
export interface TermDraft {
  /** Minerva's ID for a term that is in the model, a made-up one for a new term. */
  uid: string
  slot: SlotId
  /** To the term above it. Null for the root. */
  relation: Entity | null
  /** Null while none is chosen. Without an ID when the model has one that can't be read here. */
  term: Term | null
  /** A "NOT" annotation. */
  isComplement: boolean
  /** For the relation. The evidence for the function is on its enabler, as in Noctua. */
  evidence: EvidenceDraft[]
  evidenceChoice: EvidenceChoice | null
  children: TermDraft[]
}
