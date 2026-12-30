import type { GraphModel, GraphNode } from '../models/cam'
import { ActivityType } from '../models/cam'
import type { JoinRule } from '../models/joinOptions'
import type { ChemicalEnd } from './chemicalLinks'
import { getModelIds } from './copies'
import type { JoinedActivity, JoinedGraph } from './joinServices'
import { getBoxLabel, getSharedGraph } from './joinServices'
import type { UnitField } from './unitFields'
import { getTermKey, getTermLabel, getUnitFields, UNIT_FIELDS } from './unitFields'
import type { LinkedGraph } from './unlinkedModels'

/** The terms of a box in one field, each once, with the models that give it. */
export function getTerms({ activities }: JoinedActivity, field: UnitField) {
  const terms = new Map<string, { node: GraphNode; modelIds: Set<string> }>()
  for (const activity of activities) {
    for (const { node } of getUnitFields(activity)[field]) {
      const term = terms.get(getTermKey(node)) ?? { node, modelIds: new Set() }
      terms.set(getTermKey(node), term)
      term.modelIds.add(activity.modelId)
    }
  }
  return [...terms.values()]
}

const SHARED_FIELDS: UnitField[] = ['enabler', 'function', 'process', 'location', 'cellType']

/** The papers and other sources that a box gives as evidence. */
export const getReferences = ({ activities }: JoinedActivity) => [
  ...new Set(
    activities
      .flatMap(({ edges, connections }) => [...edges, ...connections])
      .flatMap(({ evidence }) => evidence.map(({ reference }) => reference))
      .filter(Boolean)
  ),
]

/** Boxes as tab-separated text, with a row for each, and the name and ID of each term. */
function getBoxTable(
  boxes: JoinedActivity[],
  models: GraphModel[],
  fields: UnitField[],
  hasReferences: boolean
): string {
  const header = [
    ...fields.flatMap(field => [UNIT_FIELDS[field], `${UNIT_FIELDS[field]} ID`]),
    ...(hasReferences ? ['References'] : []),
    'Number of models',
    'Model IDs',
    'Models',
  ]
  const rows = boxes.map(box => {
    const modelIds = getModelIds(box.activities)
    return [
      ...fields.flatMap(field => {
        const nodes = getTerms(box, field).map(({ node }) => node)
        return [nodes.map(getTermLabel), nodes.map(getTermKey)]
      }),
      ...(hasReferences ? [getReferences(box)] : []),
      [String(modelIds.length)],
      modelIds,
      modelIds.map(modelId => models.find(({ id }) => id === modelId)?.title || modelId),
    ].map(values => values.join('; '))
  })
  return [header, ...rows]
    .map(cells => cells.map(cell => cell.replace(/\s+/g, ' ')).join('\t') + '\n')
    .join('')
}

/** The shared boxes of units. */
export const getSharedTable = (graph: JoinedGraph, models: GraphModel[]) =>
  getBoxTable(
    getSharedGraph(graph).activities.filter(({ type }) => type === ActivityType.ACTIVITY),
    models,
    SHARED_FIELDS,
    false
  )

/** Everything known about these boxes. */
export const getFullTable = (boxes: JoinedActivity[], models: GraphModel[]) =>
  getBoxTable(boxes, models, Object.keys(UNIT_FIELDS) as UnitField[], true)

const toTerm = (node: GraphNode) => ({ id: getTermKey(node), label: getTermLabel(node) })

const toEnds = (ends: ChemicalEnd[]) =>
  ends.map(({ molecule, unit, role }) => ({
    model: molecule.modelId,
    molecule: molecule.uid,
    unit: unit.uid,
    role,
  }))

/**
 * What is drawn, as JSON. It has a form of its own, because a GO-CAM model has no place for several
 * models behind one unit, and so nobody takes it for a model that can be loaded.
 */
export function getGraphFile(
  { activities, edges, chemicalLinks, proteinLinks }: LinkedGraph,
  models: GraphModel[],
  { match, options, exceptions }: JoinRule
): string {
  const file = {
    note: 'Several GO-CAM models drawn as one graph. For reading only: this is not a GO-CAM model and must not be loaded into Noctua.',
    joinedBy: {
      match,
      options,
      byHand: (exceptions?.joined.length ?? 0) + (exceptions?.split.length ?? 0) > 0,
    },
    models: models.map(({ id, title, state, speciesIds }) => ({
      id,
      title,
      state,
      species: speciesIds,
    })),
    boxes: activities.map(box => ({
      id: box.uid,
      type: box.type === ActivityType.ACTIVITY ? 'unit' : 'molecule',
      label: getBoxLabel(box),
      models: getModelIds(box.activities),
      units: box.activities.map(({ uid }) => uid),
      terms: Object.fromEntries(
        (Object.keys(UNIT_FIELDS) as UnitField[]).flatMap(field => {
          const terms = getTerms(box, field)
          if (terms.length === 0) return []
          return [
            [
              field,
              terms.map(({ node, modelIds }) => ({ ...toTerm(node), models: [...modelIds] })),
            ],
          ]
        })
      ),
    })),
    relations: edges.map(({ id, label, sourceId, targetId, edges }) => ({
      from: sourceId,
      to: targetId,
      relation: { id, label },
      models: getModelIds(edges),
    })),
    chemicalLinks: chemicalLinks.map(({ chemical, locations, cellType, made, used }) => ({
      chemical: toTerm(chemical),
      locations: locations.map(toTerm),
      cellType,
      made: toEnds(made),
      used: toEnds(used),
    })),
    proteinLinks: proteinLinks.map(({ protein, relation, boxUids, units }) => {
      const [first, second] = boxUids.map((box, index) => ({
        box,
        models: getModelIds(units[index]),
      }))
      return relation === 'has input'
        ? { protein: toTerm(protein), inputOf: first, activeIn: second }
        : { protein: toTerm(protein), partOf: second, activeIn: first }
    }),
  }
  return JSON.stringify(file, null, 2)
}
