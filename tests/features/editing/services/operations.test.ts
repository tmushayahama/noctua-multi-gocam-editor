import { describe, expect, it } from 'vitest'
import { Relations } from '@/@noctua.core/models/relations'
import { planChange } from '@/features/editing/services/bulkPlan'
import {
  createDraft,
  getSharedUids,
  removeEmptyTerms,
  updateDraft,
} from '@/features/editing/services/draftServices'
import type { Operation } from '@/features/editing/services/operations'
import { getDeleteOperations, getUnitOperations } from '@/features/editing/services/operations'
import { RootTypes } from '@/features/gocam/models/cam'
import { transformGraphData } from '@/features/gocam/services/graphServices'

const ROOTS: Record<string, string> = {
  function: RootTypes.MOLECULAR_FUNCTION,
  gene: RootTypes.MOLECULAR_ENTITY,
  process: RootTypes.BIOLOGICAL_PROCESS,
  location: RootTypes.CELLULAR_COMPONENT,
  cell: 'CL:0000000',
}
const { ENABLED_BY, PART_OF, OCCURS_IN } = Relations

/** A model from individuals such as 'location1', and facts as [from, relation, to]. */
const createModel = (facts: [string, string, string][], withoutTerm: string[] = []) => {
  const ids = [...new Set(facts.flatMap(([subject, , object]) => [subject, object]))]
  return transformGraphData({
    id: 'gomodel:1',
    individuals: ids.map(id => ({
      id,
      type: withoutTerm.includes(id) ? [] : [{ type: 'class', id: `term of ${id}`, label: id }],
      'root-type': [{ id: ROOTS[id.replace(/\d/, '')] }],
    })),
    facts: facts.map(([subject, property, object]) => ({ subject, property, object })),
  })
}

const UNIT: [string, string, string][] = [
  ['function1', ENABLED_BY, 'gene1'],
  ['function1', PART_OF, 'process1'],
  ['function1', OCCURS_IN, 'location1'],
]

const summarize = (operations: Operation[]) =>
  operations.map(({ entity, operation, arguments: args }) =>
    [operation, entity, args.individual ?? `${args.subject} > ${args.object}`].join(' ')
  )

/** What is sent when these rows are removed in the form. */
const removeRows = (model: ReturnType<typeof createModel>, ...uids: string[]) => {
  const unit = model.activities.find(({ uid }) => uid === 'function1')!
  const draft = uids.reduce((draft, uid) => updateDraft(draft, uid, () => null), createDraft(unit))
  return summarize(getUnitOperations(removeEmptyTerms(draft), unit, model))
}

const deleteUnit = (model: ReturnType<typeof createModel>) =>
  summarize(
    getDeleteOperations(
      model.activities.find(({ uid }) => uid === 'function1')!,
      model
    )
  )

describe('editing a unit', () => {
  it('sends nothing when nothing was changed', () => {
    expect(removeRows(createModel(UNIT))).toEqual([])
  })

  it('removes a term that nothing else uses', () => {
    expect(removeRows(createModel(UNIT), 'process1')).toEqual(['remove individual process1'])
  })

  it('leaves a term without an ID alone', () => {
    const model = createModel(UNIT, ['location1'])
    expect(removeRows(model)).toEqual([])
    expect(removeRows(model, 'process1')).toEqual(['remove individual process1'])
  })

  it('still removes a term without an ID when asked to', () => {
    expect(removeRows(createModel(UNIT, ['location1']), 'location1')).toEqual([
      'remove individual location1',
    ])
  })

  it('keeps a term that another part of the unit uses', () => {
    const model = createModel([...UNIT, ['process1', OCCURS_IN, 'location1']])
    expect(removeRows(model, 'process1')).toEqual(['remove individual process1'])
    expect(removeRows(model, 'location1')).toEqual(['remove edge function1 > location1'])
  })

  it('only takes away the relation to a term that another unit uses', () => {
    const model = createModel([
      ...UNIT,
      ['location1', PART_OF, 'cell1'],
      ['function2', ENABLED_BY, 'gene2'],
      ['function2', OCCURS_IN, 'location1'],
    ])
    expect(removeRows(model, 'location1')).toEqual(['remove edge function1 > location1'])
  })

  it('keeps a term that a function without an enabler uses', () => {
    const model = createModel([...UNIT, ['function2', OCCURS_IN, 'location1']])
    expect(removeRows(model, 'location1')).toEqual(['remove edge function1 > location1'])
  })
})

describe('changing evidence', () => {
  it('keeps several references and "with" values apart', () => {
    const annotate = (key: string, ...values: string[]) => values.map(value => ({ key, value }))
    const model = transformGraphData({
      id: 'gomodel:1',
      individuals: [
        ...UNIT.slice(0, 2).flatMap(([, , id]) => ({
          id,
          'root-type': [{ id: ROOTS[id.slice(0, -1)] }],
        })),
        { id: 'function1', 'root-type': [{ id: ROOTS.function }] },
        {
          id: 'evidence1',
          type: [{ type: 'class', id: 'ECO:0000314', label: 'direct assay evidence' }],
          'root-type': [{ id: RootTypes.EVIDENCE }],
          annotations: [
            ...annotate('source', 'PMID:1', 'PMID:2'),
            ...annotate('with', 'UniProtKB:1,UniProtKB:2', 'MGI:3'),
          ],
        },
      ],
      facts: UNIT.slice(0, 2).map(([subject, property, object]) => ({
        subject,
        property,
        object,
        annotations: object === 'process1' ? annotate('evidence', 'evidence1') : [],
      })),
    })
    const [unit] = model.activities
    const draft = updateDraft(createDraft(unit), 'process1', term => ({
      ...term,
      evidence: term.evidence.map(one => ({ ...one, reference: one.reference + ', PMID:3' })),
    }))
    const added = getUnitOperations(draft, unit, model).flatMap(({ entity, arguments: args }) =>
      entity === 'individual' ? (args.values ?? []) : []
    )
    expect(added).toEqual([
      ...annotate('source', 'PMID:1', 'PMID:2', 'PMID:3'),
      ...annotate('with', 'UniProtKB:1,UniProtKB:2', 'MGI:3'),
    ])
  })
})

describe('deleting a unit', () => {
  it('takes its terms with it', () => {
    expect(deleteUnit(createModel(UNIT))).toEqual([
      'remove individual function1',
      'remove individual gene1',
      'remove individual process1',
      'remove individual location1',
    ])
  })

  it('keeps what something else uses, and what that leads to', () => {
    const model = createModel([
      ...UNIT,
      ['location1', PART_OF, 'cell1'],
      ['function2', OCCURS_IN, 'location1'],
    ])
    expect(deleteUnit(model)).toEqual([
      'remove individual function1',
      'remove individual gene1',
      'remove individual process1',
    ])
    expect([...getSharedUids(model, model.activities[0])]).toEqual(['location1', 'cell1'])
  })
})

describe('changing a term of many units', () => {
  const term = { id: 'GO:0005886', label: 'plasma membrane', rootTypes: [ROOTS.location] }

  it('skips a term without an ID, which Noctua could not replace', () => {
    const model = createModel(UNIT, ['location1'])
    const [{ units }] = planChange(model.activities, [model], 'location', term)
    expect(units[0].skipReason).toBe("Has a term that can't be read, so remove it first")
  })
})
