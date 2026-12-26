import type { Activity, GraphModel, GraphNode } from '../models/cam'
import { ActivityType } from '../models/cam'
import { getModelIds } from './copies'
import type { JoinedActivity, JoinedGraph } from './joinServices'
import { getSharedSpecies, isForAllSpecies } from './joinServices'
import type { UnitField } from './unitFields'
import { getUnitFields } from './unitFields'

/**
 * A protein or complex that has a part in two models: active in one, and in the other an input of a unit
 * or a part of its complex. It is worked out, and in no model.
 */
export interface ProteinLink {
  uid: string
  protein: GraphNode
  /** As it reads from the first box to the second. */
  relation: 'has input' | 'part of complex'
  boxUids: [string, string]
  /** The units of each box that are linked. */
  units: [Activity[], Activity[]]
}

/** The proteins in a field of a unit, and the boxes of other models in which each is active. */
function pairUp(
  { activities }: JoinedGraph,
  models: GraphModel[],
  field: UnitField,
  isPair: (unit: Activity, active: JoinedActivity) => boolean = () => true
) {
  const boxes = activities.filter(({ type }) => type === ActivityType.ACTIVITY)
  return boxes.flatMap(box => {
    const values = box.activities.flatMap(unit =>
      getUnitFields(unit)[field].map(({ node }) => ({ unit, node }))
    )
    const proteins = new Map(values.map(({ node }) => [node.id, node]))
    return [...proteins].flatMap(([id, protein]) =>
      boxes.flatMap(activeBox => {
        const isLinked = (unit: Activity, active: Activity) =>
          unit.modelId !== active.modelId &&
          (!isForAllSpecies(protein) ||
            getSharedSpecies(unit.modelId, active.modelId, models) !== null)
        const allActive = activeBox.activities.filter(({ enabledBy }) => id && enabledBy?.id === id)
        const units = values
          .filter(({ unit, node }) => node.id === id && isPair(unit, activeBox))
          .map(({ unit }) => unit)
          .filter(unit => allActive.some(active => isLinked(unit, active)))
        const active = allActive.filter(other => units.some(unit => isLinked(unit, other)))
        return units.length > 0 ? [{ protein, box, units, activeBox, active }] : []
      })
    )
  })
}

/** Inputs that are active in another model, and active proteins that are part of a complex in another. */
export const getProteinLinks = (graph: JoinedGraph, models: GraphModel[]): ProteinLink[] => [
  // Without those where the model with the input has the protein in that box too, which shows it already.
  ...pairUp(
    graph,
    models,
    'inputs',
    ({ modelId }, activeBox) => !getModelIds(activeBox.activities).includes(modelId)
  ).map(({ protein, box, units, activeBox, active }): ProteinLink => ({
    uid: `protein ${box.uid} ${activeBox.uid}`,
    protein,
    relation: 'has input',
    boxUids: [box.uid, activeBox.uid],
    units: [units, active],
  })),
  ...pairUp(graph, models, 'components').map(
    ({ protein, box, units, activeBox, active }): ProteinLink => ({
      uid: `part ${activeBox.uid} ${box.uid}`,
      protein,
      relation: 'part of complex',
      boxUids: [activeBox.uid, box.uid],
      units: [active, units],
    })
  ),
]

/** The units a link connects. */
export const getLinkedUnits = ({ units }: ProteinLink) => units.flat()
