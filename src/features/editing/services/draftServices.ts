import { nanoid } from '@reduxjs/toolkit'
import type {
  Activity,
  Edge,
  Evidence,
  GraphModel,
  GraphNode,
  Term,
} from '@/features/gocam/models/cam'
import { ActivityType } from '@/features/gocam/models/cam'
import type { EvidenceChoice, EvidenceDraft, TermDraft } from '../models/draft'
import type { SlotId } from '../models/slots'
import { SLOTS } from '../models/slots'

export const createEvidence = (): EvidenceDraft => ({
  uid: nanoid(),
  code: null,
  reference: '',
  with: '',
})

export const toEvidenceDraft = ({ uid, id, label, ...rest }: Evidence): EvidenceDraft => ({
  uid,
  code: { id, label },
  reference: rest.reference,
  with: rest.with,
})

export const createTerm = (slot: SlotId, children: TermDraft[] = []): TermDraft => ({
  uid: nanoid(),
  slot,
  relation: SLOTS[slot].relation,
  term: null,
  isComplement: false,
  evidence: [createEvidence()],
  evidenceChoice: null,
  children,
})

/** Equal when the relation has the same evidence as before. */
export const getEvidenceContent = ({ evidence }: Edge) =>
  JSON.stringify(
    evidence.map(({ uid, id, reference, with: withFrom }) => [uid, id, reference, withFrom]).sort()
  )

/** An empty form with the terms a unit or molecule usually has. */
export const createNewDraft = (type: ActivityType): TermDraft =>
  type === ActivityType.MOLECULE
    ? createTerm('chemical', [createTerm('chemicalLocation')])
    : createTerm('function', [createTerm('enabler'), createTerm('process'), createTerm('location')])

const getSlot = (parentSlot: SlotId, edge: Edge): SlotId => {
  const slots = SLOTS[parentSlot].children.filter(slot => SLOTS[slot].accepts(edge.target))
  return (
    slots.find(slot => SLOTS[slot].relation?.id === edge.id) ??
    // Noctua has several relations from a function to a process.
    slots.find(slot => slot === 'process') ??
    'other'
  )
}

/** The relation a term is shown with in the form. It can have more, and then this is the nearest to the unit. */
export const getEdge = (original: Activity | null, uid: string) =>
  original?.edges.find(({ targetId }) => targetId === uid)

/** The unit as it is in the model. */
export function createDraft(activity: Activity): TermDraft {
  const toTerm = (node: GraphNode, slot: SlotId, edge: Edge | null): TermDraft => {
    const children = activity.edges
      .filter(child => child.sourceId === node.uid && getEdge(activity, child.targetId) === child)
      .map(child => toTerm(child.target, getSlot(slot, child), child))
    return {
      uid: node.uid,
      slot,
      relation: edge && { id: edge.id, label: edge.label },
      term: { id: node.id, label: node.label, rootTypes: node.rootTypes },
      isComplement: node.isComplement,
      evidence: edge?.evidence.map(toEvidenceDraft) ?? [],
      evidenceChoice: null,
      children,
    }
  }
  const slot = activity.type === ActivityType.MOLECULE ? 'chemical' : 'function'
  return toTerm(activity.rootNode, slot, null)
}

/** The same draft with one of its terms changed, or removed when `change` gives null. */
export const updateDraft = (
  draft: TermDraft,
  uid: string,
  change: (term: TermDraft) => TermDraft | null
): TermDraft => {
  if (draft.uid === uid) return change(draft) ?? draft
  return {
    ...draft,
    children: draft.children.flatMap(child =>
      child.uid === uid ? (change(child) ?? []) : updateDraft(child, uid, change)
    ),
  }
}

export const getAllTerms = (draft: TermDraft): TermDraft[] => [
  draft,
  ...draft.children.flatMap(getAllTerms),
]

/** Equal for a unit that is the same as before. Noctua can give everything in another order. */
export const getUnitContent = ({ nodes, edges }: Activity) =>
  JSON.stringify([
    nodes.map(({ uid, id, isComplement }) => [uid, id, isComplement].join(' ')).sort(),
    edges.map(edge => `${edge.uid} ${getEvidenceContent(edge)}`).sort(),
  ])

/** A term that is in the model, but that this app can't show or change. */
export const isUnreadable = ({ term }: TermDraft) => term?.id === ''

/** These, and everything the relations lead to from them. */
export const follow = (uids: Iterable<string>, edges: Edge[]) => {
  const found = new Set(uids)
  // It grows while this runs, so what is found is followed too.
  for (const uid of found) {
    for (const { sourceId, targetId } of edges) if (sourceId === uid) found.add(targetId)
  }
  return found
}

/** The terms of a unit that anything else in the model uses too, with what is attached to them. */
export const getSharedUids = (model: GraphModel, activity: Activity) => {
  const ownUids = new Set(activity.nodes.map(({ uid }) => uid))
  const usedUids = model.edges
    .filter(({ sourceId, targetId }) => !ownUids.has(sourceId) && ownUids.has(targetId))
    .map(({ targetId }) => targetId)
  // Relations to the unit itself are not about its terms.
  return follow(
    usedUids.filter(uid => uid !== activity.uid),
    activity.edges
  )
}

export const getEnabler = (draft: TermDraft) =>
  draft.children.find(({ slot }) => slot === 'enabler')

export const isTermChanged = (term: TermDraft, original: Activity | null) => {
  const node = original?.nodes.find(({ uid }) => uid === term.uid)
  return !node || node.id !== term.term?.id
}

/** Choose a term. Its evidence has to be decided on again. */
export const setTerm = (draft: TermDraft, uid: string, term: Term | null): TermDraft => {
  const changed = updateDraft(draft, uid, current => ({ ...current, term, evidenceChoice: null }))
  const enabler = getEnabler(draft)
  // A new function needs new evidence too, and that is on the enabler.
  return draft.uid === uid && enabler
    ? updateDraft(changed, enabler.uid, current => ({ ...current, evidenceChoice: null }))
    : changed
}

/** Whether this term's evidence was given for something else. For an enabler, also the function. */
export const isStatementChanged = (
  term: TermDraft,
  draft: TermDraft,
  original: Activity | null
): boolean =>
  isTermChanged(term, original) || (term.slot === 'enabler' && isTermChanged(draft, original))

/** Whether the curator has to say what happens to the evidence of this term. */
export const hasEvidenceQuestion = (
  term: TermDraft,
  draft: TermDraft,
  original: Activity | null
): boolean =>
  Boolean(getEdge(original, term.uid)?.evidence.length) && isStatementChanged(term, draft, original)

export const setEvidenceChoice = (
  draft: TermDraft,
  uid: string,
  evidenceChoice: EvidenceChoice,
  original: Activity | null
): TermDraft =>
  updateDraft(draft, uid, term => ({
    ...term,
    evidenceChoice,
    evidence:
      evidenceChoice === 'keep'
        ? (getEdge(original, uid)?.evidence.map(toEvidenceDraft) ?? [])
        : [createEvidence()],
  }))

/** Rows left empty in the form are not part of the unit. An enabler is always needed. */
export const removeEmptyTerms = (draft: TermDraft): TermDraft => ({
  ...draft,
  children: draft.children
    .map(removeEmptyTerms)
    .filter(({ slot, term, children }) => slot === 'enabler' || term || children.length > 0),
})

/** The unit as it would be after saving, to see where it would be drawn. */
export function toActivity(
  draft: TermDraft,
  modelId: string,
  original: Activity | null = null
): Activity {
  const nodes: GraphNode[] = []
  const edges: Edge[] = []
  const add = ({ uid, term, isComplement, children }: TermDraft): GraphNode => {
    const { id, label, rootTypes } = term ?? { id: '', label: '', rootTypes: [] }
    const node = { uid, modelId, id, label, rootTypes, isComplement }
    nodes.push(node)
    for (const child of children) {
      const target = add(child)
      if (!child.relation) continue
      edges.push({
        ...child.relation,
        uid: `${uid}|${child.relation.id}|${child.uid}`,
        modelId,
        sourceId: uid,
        targetId: child.uid,
        target,
        evidence: [],
      })
    }
    return node
  }
  const rootNode = add(draft)
  return {
    uid: draft.uid,
    modelId,
    type: draft.slot === 'chemical' ? ActivityType.MOLECULE : ActivityType.ACTIVITY,
    rootNode,
    enabledBy: nodes.find(({ uid }) => uid === getEnabler(draft)?.uid) ?? null,
    nodes,
    edges,
    connections: original?.connections ?? [],
  }
}
