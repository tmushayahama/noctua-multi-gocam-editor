import { USUAL_FORMS } from '../data/currencyChemicals'
import type { GraphModel } from '../models/cam'
import { ActivityType, RootTypes } from '../models/cam'
import type { JoinRule } from '../models/joinOptions'
import { JOIN_OPTIONS, MATCH_FIELDS } from '../models/joinOptions'
import { getChemicalLinks, getUnlinkedChemicals, lacksLocation } from './chemicalLinks'
import { getCopyCount, getModelIds } from './copies'
import type { JoinedActivity, JoinedGraph } from './joinServices'
import { getBoxLabel, getMatchKey, getOptionKey, getSpeciesKey } from './joinServices'
import { getProteinLinks } from './proteinLinks'
import type { UnitField } from './unitFields'
import { getFieldKey, getTermKey, getTermLabel, getUnitFields, UNIT_FIELDS } from './unitFields'
import { getUnlinkedModelIds } from './unlinkedModels'

export interface JoinCheck {
  uid: string
  /** The enabler, the chemical or the title of the model. */
  label: string
  reasons: string[]
  note?: string
  boxUids: string[]
}

/** What a shared box can mix, unless the join rule keeps it apart. */
const MIXED_REASONS: [UnitField, string][] = [
  ['function', 'Mixed functions'],
  ['process', 'Mixed processes'],
  ['cellType', 'Mixed cell types'],
]

const COPIES_REASON = 'More than once in a model'

/** The units behind a box do not all give the same terms for this field. */
const unitsDiffer = ({ activities }: JoinedActivity, field: UnitField) =>
  new Set(activities.map(activity => getFieldKey(activity, field))).size > 1

/** Whether models that share a complex list the same parts of it. Its term is enough to join them. */
export const getPartsNote = (box: JoinedActivity) => {
  const [{ enabledBy }] = box.activities
  const isComplex = enabledBy?.rootTypes.includes(RootTypes.PROTEIN_CONTAINING_COMPLEX)
  if (!isComplex || getModelIds(box.activities).length < 2) return null
  if (box.activities.some(unit => getUnitFields(unit).components.length === 0))
    return 'Parts not listed'
  return unitsDiffer(box, 'components') ? 'Parts differ' : null
}

/** GO has no term for it, so such a unit has the most general one. */
export const hasUnknownFunction = ({ activities }: JoinedActivity) =>
  activities.some(({ rootNode }) => rootNode.id === RootTypes.MOLECULAR_FUNCTION)

/** Who disagrees about this field: the models, or only the copies inside them. */
export const getDisagreement = (box: JoinedActivity, field: UnitField) => {
  if (!unitsDiffer(box, field)) return null
  const keys = getModelIds(box.activities).map(id => {
    const copies = box.activities.filter(({ modelId }) => modelId === id)
    return [...new Set(copies.map(copy => getFieldKey(copy, field)))].sort().join('|')
  })
  return new Set(keys).size > 1 ? 'Models differ' : 'Copies differ'
}

/** Why boxes with the same enabler are apart. */
export const getApartReasons = (
  boxes: JoinedActivity[],
  { match, options, exceptions }: JoinRule,
  models: GraphModel[]
): string[] => {
  const units = boxes.map(box => box.activities[0])
  const species = new Set(units.map(unit => getSpeciesKey(unit, models)))
  const reasons = [
    units.some(({ uid }) => exceptions?.split.includes(uid)) && 'Split by hand',
    species.size > 1 && (species.has('') ? 'Species missing' : 'Species differs'),
    ...MATCH_FIELDS.flatMap(field => {
      const keys = units.map(unit => getMatchKey(unit, field, match))
      return [
        new Set(keys.filter(Boolean)).size > 1 && `${UNIT_FIELDS[field]} differs`,
        keys.includes('') && `${UNIT_FIELDS[field]} missing`,
      ]
    }),
    ...options.map(
      option =>
        new Set(units.map(unit => getOptionKey(unit, option, models))).size > 1 &&
        JOIN_OPTIONS[option].reason
    ),
  ].filter(reason => typeof reason === 'string')
  // Nothing else differs, so a model has it with two functions, which the match leaves out.
  return reasons.length > 0 ? reasons : [COPIES_REASON]
}

/** GO and the other ontologies put this in front of the name of a term that is no longer used. */
const hasObsoleteTerm = ({ activities }: JoinedActivity) =>
  activities.some(activity =>
    Object.values(getUnitFields(activity)).some(values =>
      values.some(({ node }) => /^obsolete\b/i.test(node.label))
    )
  )

/** What a curator may want to look at: units that did not join, mixed boxes, gaps and old terms. */
export function getJoinChecks(
  graph: JoinedGraph,
  rule: JoinRule,
  models: GraphModel[]
): JoinCheck[] {
  const { activities } = graph
  const units = activities.filter(({ type }) => type === ActivityType.ACTIVITY)

  const boxesByEnabler = new Map<string, JoinedActivity[]>()
  for (const box of units) {
    const { enabledBy } = box.activities[0]
    if (!enabledBy?.id) continue
    const key = getTermKey(enabledBy)
    boxesByEnabler.set(key, [...(boxesByEnabler.get(key) ?? []), box])
  }
  const apart = [...boxesByEnabler].flatMap(([key, boxes]) => {
    const modelIds = getModelIds(boxes.flatMap(box => box.activities))
    // Two boxes of a single model are two steps of it.
    if (boxes.length < 2 || modelIds.length < 2) return []
    return {
      uid: `apart ${key}`,
      label: getBoxLabel(boxes[0]),
      reasons: getApartReasons(boxes, rule, models),
      boxUids: boxes.map(({ uid }) => uid),
    }
  })

  const mixed = units.flatMap(box => {
    const reasons = MIXED_REASONS.flatMap(([field, reason]) =>
      unitsDiffer(box, field) ? reason : []
    )
    const partsNote = getPartsNote(box)
    if (partsNote) reasons.push(partsNote)
    if (hasUnknownFunction(box)) reasons.push('Function unknown')
    if (getCopyCount(box.activities) > 1) reasons.push(COPIES_REASON)
    if (reasons.length === 0) return []
    return { uid: `mixed ${box.uid}`, label: getBoxLabel(box), reasons, boxUids: [box.uid] }
  })

  const obsolete = activities.filter(hasObsoleteTerm).map(box => ({
    uid: `obsolete ${box.uid}`,
    label: getBoxLabel(box),
    reasons: ['Obsolete term'],
    boxUids: [box.uid],
  }))

  const chemicalLinks = getChemicalLinks(graph, models, rule)
  const endsWithoutLocation = chemicalLinks
    .flatMap(({ made, used }) => [...made, ...used])
    .filter(({ molecule }) => lacksLocation(molecule))
  const withoutLocation = [
    ...Map.groupBy(endsWithoutLocation, ({ molecule }) => molecule.rootNode.id).values(),
  ].map(ends => ({
    uid: `location ${ends[0].molecule.rootNode.id}`,
    label: getTermLabel(ends[0].molecule.rootNode),
    reasons: ['Location not stated for a chemical link'],
    boxUids: [...new Set(ends.map(({ boxUid }) => boxUid))],
  }))
  const unlinkedChemicals = getUnlinkedChemicals(graph, models, rule).map(
    ({ chemical, reason, boxUids }) => ({
      uid: `${reason} ${chemical.id}`,
      label: getTermLabel(chemical),
      reasons: [`${reason} for a chemical link`],
      boxUids,
    })
  )

  const otherForms = activities.filter(({ activities: [{ rootNode }] }) =>
    USUAL_FORMS.has(rootNode.id)
  )
  const unusualForms = [
    ...Map.groupBy(otherForms, ({ activities: [{ rootNode }] }) => rootNode.id),
  ].map(([id, boxes]) => ({
    uid: `form ${id}`,
    label: getBoxLabel(boxes[0]),
    reasons: ['Other form of a common chemical'],
    note: `${id}, the GO list has ${USUAL_FORMS.get(id)}`,
    boxUids: boxes.map(({ uid }) => uid),
  }))

  const linkedGraph = { ...graph, chemicalLinks, proteinLinks: getProteinLinks(graph, models) }
  const drawnIds = getModelIds(activities.flatMap(box => box.activities))
  const unlinkedIds = drawnIds.length > 1 ? getUnlinkedModelIds(linkedGraph, drawnIds) : []
  const unlinkedModels = unlinkedIds.map(modelId => ({
    uid: `unlinked ${modelId}`,
    label: models.find(({ id }) => id === modelId)?.title || modelId,
    reasons: ['Model without links'],
    boxUids: activities
      .filter(box => box.activities.some(unit => unit.modelId === modelId))
      .map(({ uid }) => uid),
  }))

  return [
    ...apart,
    ...mixed,
    ...obsolete,
    ...withoutLocation,
    ...unlinkedChemicals,
    ...unusualForms,
    ...unlinkedModels,
  ].sort((a, b) => a.label.localeCompare(b.label))
}
