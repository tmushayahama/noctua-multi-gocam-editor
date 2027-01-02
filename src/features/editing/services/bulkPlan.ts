import type { Activity, GraphModel, Term } from '@/features/gocam/models/cam'
import type { EvidenceChoice, EvidenceDraft, TermDraft } from '../models/draft'
import {
  createDraft,
  createTerm,
  getAllTerms,
  getSharedUids,
  isUnreadable,
  setEvidenceChoice,
  setTerm,
  updateDraft,
} from './draftServices'
import type { Operation } from './operations'
import { getUnitOperations } from './operations'

/** A save can take only so many: Noctua gets slow with more, as the other editors found. */
export const MAX_UNITS = 13

/** The terms that can be changed in many units at once. */
export const BULK_SLOTS = ['process', 'location', 'cellType', 'anatomy'] as const
export type BulkSlot = (typeof BULK_SLOTS)[number]

/** What will happen to one unit. */
export type UnitPlan = { activity: Activity } & (
  | { skipReason: string }
  | { skipReason?: undefined; oldTerm: TermDraft | null; hasEvidence: boolean }
)

export interface ModelPlan {
  model: GraphModel
  units: UnitPlan[]
}

/** What a missing term is attached to. */
const getParent = (draft: TermDraft, slot: BulkSlot): TermDraft | undefined => {
  if (slot === 'process' || slot === 'location') return draft
  const terms = getAllTerms(draft)
  const cell = slot === 'anatomy' ? terms.find(term => term.slot === 'cellType') : undefined
  return cell ?? terms.find(term => term.slot === 'location')
}

const planUnit = (activity: Activity, model: GraphModel, slot: BulkSlot, term: Term): UnitPlan => {
  const draft = createDraft(activity)
  const current = getAllTerms(draft).filter(other => other.slot === slot)
  if (current.length > 1) {
    return { activity, skipReason: 'Has more than one, so edit it on its own' }
  }
  const [oldTerm = null] = current
  if (oldTerm && isUnreadable(oldTerm)) {
    return { activity, skipReason: "Has a term that can't be read, so remove it first" }
  }
  if (oldTerm?.term?.id === term.id) return { activity, skipReason: 'Already has this term' }
  const parent = getParent(draft, slot)
  if (!parent) {
    const name = slot === 'cellType' ? 'cell type' : 'anatomy'
    return { activity, skipReason: `Has no location to put the ${name} on` }
  }
  if (getSharedUids(model, activity).has((oldTerm ?? parent).uid)) {
    return { activity, skipReason: 'Something else uses the same term, so edit it on its own' }
  }
  return { activity, oldTerm, hasEvidence: Boolean(oldTerm?.evidence.length) }
}

/** What changing this term does to each of these units, model by model. */
export const planChange = (
  activities: Activity[],
  models: GraphModel[],
  slot: BulkSlot,
  term: Term
): ModelPlan[] =>
  models.flatMap(model => {
    const units = activities
      .filter(({ modelId }) => modelId === model.id)
      .map(activity => planUnit(activity, model, slot, term))
    return units.length > 0 ? { model, units } : []
  })

export const getChangedUnits = ({ units }: ModelPlan) =>
  units.flatMap(unit => (unit.skipReason === undefined ? unit : []))

export const getPlanOperations = (
  plan: ModelPlan,
  slot: BulkSlot,
  term: Term,
  evidenceChoice: EvidenceChoice | null,
  evidence: EvidenceDraft[]
): Operation[] =>
  getChangedUnits(plan).flatMap(({ activity, oldTerm, hasEvidence }) => {
    const draft = createDraft(activity)
    if (!oldTerm) {
      const added = { ...createTerm(slot), term, evidence }
      const parent = getParent(draft, slot)!
      const changed = updateDraft(draft, parent.uid, current => ({
        ...current,
        children: [...current.children, added],
      }))
      return getUnitOperations(changed, activity, plan.model)
    }
    const { uid } = oldTerm
    const changed = setTerm(draft, uid, term)
    const isKept = hasEvidence && evidenceChoice === 'keep'
    return getUnitOperations(
      isKept
        ? setEvidenceChoice(changed, uid, 'keep', activity)
        : updateDraft(changed, uid, current => ({ ...current, evidence })),
      activity,
      plan.model
    )
  })
