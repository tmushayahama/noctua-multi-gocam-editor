import { nanoid } from '@reduxjs/toolkit'
import type { Activity, Edge, Entity, Evidence, GraphModel } from '@/features/gocam/models/cam'
import type { EvidenceDraft, TermDraft } from '../models/draft'
import { follow, getEdge, getSharedUids } from './draftServices'

/** One step of a change, as Minerva takes it. A save is a list of these for one model. */
export interface Operation {
  entity: 'individual' | 'edge' | 'model'
  operation: string
  arguments: Record<string, unknown>
}

/** A relation by its ends, which is how Minerva finds it. */
export type EdgeKey = Pick<Edge, 'id' | 'sourceId' | 'targetId'>

// Pasted text can hold invisible characters, which break the export to other formats.
const clean = (value: string) => value.replace(/[\p{Cf}\s]/gu, '')

/** Several references are shown as one text, but Noctua keeps each on its own. */
export const splitReferences = (references: string) => references.split(/,\s*(?=\w+:)/)

/** Whether this evidence is in the model as it is. */
export const isSameEvidence = (draft: EvidenceDraft, evidence: Evidence | undefined) =>
  evidence !== undefined &&
  evidence.id === draft.code?.id &&
  evidence.reference === draft.reference &&
  evidence.with === draft.with

/** Minerva adds the curator, their group and the date itself. */
const createBuilder = (modelId: string) => {
  const operation = (
    entity: Operation['entity'],
    operation: string,
    args: Record<string, unknown>
  ): Operation => ({ entity, operation, arguments: { 'model-id': modelId, ...args } })
  const toEdge = ({ id, sourceId, targetId }: EdgeKey) => ({
    subject: sourceId,
    object: targetId,
    predicate: id,
  })
  const toExpressions = ({ id }: Entity, isComplement: boolean) => {
    const expression = { type: 'class', id }
    return { expressions: [isComplement ? { type: 'complement', filler: expression } : expression] }
  }

  return {
    /** Later steps of the same save can use the made-up `uid` for it. */
    addIndividual: (uid: string, term: Entity, isComplement = false) =>
      operation('individual', 'add', {
        ...toExpressions(term, isComplement),
        'assign-to-variable': uid,
      }),
    /** Keeps everything that is attached to it. */
    changeTerm: (uid: string, from: Entity, to: Entity, isComplement: boolean) => [
      operation('individual', 'remove-type', {
        individual: uid,
        ...toExpressions(from, isComplement),
      }),
      operation('individual', 'add-type', { individual: uid, ...toExpressions(to, isComplement) }),
    ],
    /** Its relations and their evidence go with it. */
    removeIndividual: (uid: string) => operation('individual', 'remove', { individual: uid }),
    addEdge: (edge: EdgeKey) => operation('edge', 'add', toEdge(edge)),
    /** Its evidence goes with it. */
    removeEdge: (edge: EdgeKey) => operation('edge', 'remove', toEdge(edge)),
    addEvidence: (edge: EdgeKey, { code, reference, with: withFrom }: EvidenceDraft) => {
      if (!code) return []
      const uid = nanoid()
      const values = [
        ...splitReferences(reference).map(value => ({ key: 'source', value: clean(value) })),
        // Unlike several in one value, which have no space after the comma.
        ...withFrom.split(/,\s+/).map(value => ({ key: 'with', value: clean(value) })),
      ].filter(({ value }) => value)
      return [
        operation('individual', 'add', {
          ...toExpressions(code, false),
          'assign-to-variable': uid,
        }),
        operation('individual', 'add-annotation', { individual: uid, values }),
        operation('edge', 'add-annotation', {
          ...toEdge(edge),
          values: [{ key: 'evidence', value: uid }],
        }),
      ]
    },
  }
}

/** Make the evidence of a relation what it is in the form. What is unchanged is left alone. */
function getEvidenceOperations(
  modelId: string,
  edge: EdgeKey,
  original: Evidence[],
  drafts: EvidenceDraft[]
): Operation[] {
  const { addEvidence, removeIndividual } = createBuilder(modelId)
  const isKept = ({ uid }: Evidence) => {
    const draft = drafts.find(draft => draft.uid === uid)
    return (
      draft &&
      isSameEvidence(
        draft,
        original.find(evidence => evidence.uid === uid)
      )
    )
  }
  const keptUids = original.filter(isKept).map(({ uid }) => uid)
  return [
    ...original
      .filter(({ uid }) => !keptUids.includes(uid))
      .map(({ uid }) => removeIndividual(uid)),
    ...drafts
      .filter(({ uid }) => !keptUids.includes(uid))
      .flatMap(draft => addEvidence(edge, draft)),
  ]
}

/** The steps that turn a unit into what is in the form. `original` is null for a new unit. */
export function getUnitOperations(
  draft: TermDraft,
  original: Activity | null,
  model: GraphModel
): Operation[] {
  const { addIndividual, changeTerm, removeIndividual, addEdge, removeEdge } = createBuilder(
    model.id
  )
  const operations: Operation[] = []
  const draftUids = new Set<string>()

  const visit = ({ uid, term, isComplement, children }: TermDraft) => {
    draftUids.add(uid)
    const node = original?.nodes.find(node => node.uid === uid)
    if (!node) operations.push(addIndividual(uid, term!, isComplement))
    else if (node.id !== term!.id) {
      operations.push(...changeTerm(uid, node, term!, isComplement))
    }
    for (const child of children) {
      visit(child)
      const edge = original?.edges.find(
        edge => edge.sourceId === uid && edge.targetId === child.uid
      )
      const key = { id: child.relation!.id, sourceId: uid, targetId: child.uid }
      if (!edge) operations.push(addEdge(key))
      operations.push(...getEvidenceOperations(model.id, key, edge?.evidence ?? [], child.evidence))
    }
  }
  visit(draft)

  if (!original) return operations
  const sharedUids = getSharedUids(model, original)
  // What is below a shared term is not only of this unit, so that stays as it is.
  const removedEdges = original.edges.filter(
    edge =>
      draftUids.has(edge.sourceId) &&
      !draftUids.has(edge.targetId) &&
      !sharedUids.has(edge.sourceId) &&
      getEdge(original, edge.targetId) === edge
  )
  // A term is only deleted when nothing leads to it any more. Otherwise it just loses this relation.
  const usedUids = follow(
    [...draftUids, ...sharedUids],
    original.edges.filter(edge => !removedEdges.includes(edge))
  )
  return [
    ...operations,
    ...removedEdges.filter(({ targetId }) => usedUids.has(targetId)).map(removeEdge),
    ...original.nodes
      .filter(({ uid }) => !usedUids.has(uid))
      .map(({ uid }) => removeIndividual(uid)),
  ]
}

/** Delete a unit or molecule. A term that anything else also uses stays. */
export function getDeleteOperations(activity: Activity, model: GraphModel): Operation[] {
  const { removeIndividual } = createBuilder(model.id)
  const sharedUids = getSharedUids(model, activity)
  return activity.nodes
    .filter(({ uid }) => !sharedUids.has(uid))
    .map(({ uid }) => removeIndividual(uid))
}

/** Add a relation, or turn `original` into it. */
export function getRelationOperations(
  modelId: string,
  edge: EdgeKey,
  evidence: EvidenceDraft[],
  original: Edge | null
): Operation[] {
  const { addEdge, addEvidence, removeEdge } = createBuilder(modelId)
  const isSameRelation =
    original?.id === edge.id &&
    original.sourceId === edge.sourceId &&
    original.targetId === edge.targetId
  if (isSameRelation) return getEvidenceOperations(modelId, edge, original.evidence, evidence)
  return [
    ...(original ? [removeEdge(original)] : []),
    addEdge(edge),
    // Noctua deletes evidence with its relation, so evidence that is kept is added again.
    ...evidence.flatMap(draft => addEvidence(edge, draft)),
  ]
}

export const getRemoveRelationOperations = (edge: Edge): Operation[] => [
  createBuilder(edge.modelId).removeEdge(edge),
]
