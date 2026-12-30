import { Relations } from '@/@noctua.core/models/relations'
import { ActivityType } from '../models/cam'
import { getModelIds } from './copies'
import { getLinkedUnits } from './proteinLinks'
import type { LinkedGraph } from './unlinkedModels'

/** One step from a box to the next, in the direction in which things happen. */
export interface TraceStep {
  /** What is selected for it: an arrow, a chemical link or a protein link. */
  uid: string
  from: string
  to: string
  /** The relation, or the kind of link. */
  label: string
  /** Models that say so. For a link, all it connects. */
  modelIds: string[]
  /** A link is worked out, and in no model. */
  isLink: boolean
}

export type Direction = 'upstream' | 'downstream'

/** A box that was reached, with the step that got there first. */
export interface Reached {
  boxUid: string
  /** How many steps away. */
  distance: number
  step: TraceStep
}

/** All steps of the graph. An input leads to the unit that uses it, though the model says it the other way around. */
export function getSteps({
  activities,
  edges,
  chemicalLinks,
  proteinLinks,
}: LinkedGraph): TraceStep[] {
  const moleculeUids = new Set(
    activities.filter(({ type }) => type === ActivityType.MOLECULE).map(({ uid }) => uid)
  )
  return [
    ...edges.map(({ uid, id, label, sourceId, targetId, edges }): TraceStep => {
      const isInput = id === Relations.HAS_INPUT && moleculeUids.has(targetId)
      return {
        uid,
        from: isInput ? targetId : sourceId,
        to: isInput ? sourceId : targetId,
        label: isInput ? 'input of' : label,
        modelIds: getModelIds(edges),
        isLink: false,
      }
    }),
    ...chemicalLinks.flatMap(({ uid, made, used }) => {
      const pairs = made.flatMap(from =>
        used
          // Within one model it is up to that model to say so.
          .filter(to => to.molecule.modelId !== from.molecule.modelId && to.boxUid !== from.boxUid)
          .map(to => ({ from, to }))
      )
      return [...Map.groupBy(pairs, ({ from, to }) => `${from.boxUid} ${to.boxUid}`).values()].map(
        (group): TraceStep => ({
          uid,
          from: group[0].from.boxUid,
          to: group[0].to.boxUid,
          label: 'chemical link',
          modelIds: getModelIds(group.flatMap(({ from, to }) => [from.molecule, to.molecule])),
          isLink: true,
        })
      )
    }),
    ...proteinLinks.map((link): TraceStep => ({
      uid: link.uid,
      from: link.boxUids[0],
      to: link.boxUids[1],
      label: 'protein link',
      modelIds: getModelIds(getLinkedUnits(link)),
      isLink: true,
    })),
  ]
}

/** Everything a box leads to, or everything that leads to it, the nearest first. */
export function getReached(steps: TraceStep[], start: string, direction: Direction): Reached[] {
  const [here, there] =
    direction === 'downstream' ? (['from', 'to'] as const) : (['to', 'from'] as const)
  const stepsAt = Map.groupBy(steps, step => step[here])
  const reached = new Map<string, Reached>()
  let frontier = [start]
  for (let distance = 1; frontier.length > 0; distance++) {
    const next: string[] = []
    for (const step of frontier.flatMap(boxUid => stepsAt.get(boxUid) ?? [])) {
      const boxUid = step[there]
      if (boxUid === start || reached.has(boxUid)) continue
      reached.set(boxUid, { boxUid, distance, step })
      next.push(boxUid)
    }
    frontier = next
  }
  return [...reached.values()]
}

/** The shortest way from one box to another, or null when there is none. */
export function getPath(steps: TraceStep[], from: string, to: string): TraceStep[] | null {
  const reached = new Map(
    getReached(steps, from, 'downstream').map(item => [item.boxUid, item.step])
  )
  if (!reached.has(to)) return null
  const path: TraceStep[] = []
  for (let boxUid = to; boxUid !== from; boxUid = path[0].from) path.unshift(reached.get(boxUid)!)
  return path
}

/** The steps among these boxes. */
export const getStepsAmong = (steps: TraceStep[], boxUids: string[]) => {
  const among = new Set(boxUids)
  return steps.filter(({ from, to }) => among.has(from) && among.has(to))
}
