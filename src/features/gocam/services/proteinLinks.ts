import type { Activity, GraphModel, GraphNode } from '../models/cam'
import { ActivityType } from '../models/cam'
import type { JoinedActivity, JoinedGraph } from './joinServices'
import { isForAllSpecies, shareSpecies } from './joinServices'
import { getUnitFields } from './unitFields'

/**
 * A protein or complex that a unit has as input in one model, and that is active in another. It is
 * worked out, and in no model.
 */
export interface ProteinLink {
  uid: string
  protein: GraphNode
  /** The box with the input, and the one where the protein is active. */
  boxUids: [string, string]
  users: Activity[]
  active: Activity[]
}

/** The proteins that connect boxes which no relation connects. */
export function getProteinLinks(
  { activities, edges }: JoinedGraph,
  models: GraphModel[]
): ProteinLink[] {
  const units = activities.filter(({ type }) => type === ActivityType.ACTIVITY)
  const connected = new Set(
    edges.flatMap(({ sourceId, targetId }) => [
      `${sourceId} ${targetId}`,
      `${targetId} ${sourceId}`,
    ])
  )
  const boxesByEnabler = new Map<string, JoinedActivity[]>()
  for (const box of units) {
    for (const id of new Set(box.activities.map(({ enabledBy }) => enabledBy?.id))) {
      if (id) boxesByEnabler.set(id, [...(boxesByEnabler.get(id) ?? []), box])
    }
  }

  return units.flatMap(box => {
    const inputs = box.activities.flatMap(unit =>
      getUnitFields(unit).inputs.map(({ node }) => ({ unit, node }))
    )
    const proteins = new Map(inputs.map(({ node }) => [node.id, node]))
    return [...proteins].flatMap(([id, protein]) =>
      (boxesByEnabler.get(id) ?? []).flatMap((other): ProteinLink[] => {
        if (other === box || connected.has(`${box.uid} ${other.uid}`)) return []
        const isPair = (user: Activity, unit: Activity) =>
          user.modelId !== unit.modelId &&
          (!isForAllSpecies(protein) || shareSpecies(user.modelId, unit.modelId, models))
        const allUsers = inputs.filter(({ node }) => node.id === id).map(({ unit }) => unit)
        const allActive = other.activities.filter(({ enabledBy }) => enabledBy?.id === id)
        const users = allUsers.filter(user => allActive.some(unit => isPair(user, unit)))
        const active = allActive.filter(unit => allUsers.some(user => isPair(user, unit)))
        if (users.length === 0) return []
        const uid = `protein ${box.uid} ${other.uid}`
        return [{ uid, protein, boxUids: [box.uid, other.uid], users, active }]
      })
    )
  })
}

/** The units a link connects. */
export const getLinkedUnits = ({ users, active }: ProteinLink) => [...users, ...active]
