import type { JoinedGraph } from './joinServices'
import { getSharedGraph } from './joinServices'
import type { LinkedGraph } from './unlinkedModels'

/** What models share or what links them, with everything that a relation joins to it. */
export function getConnectedGraph(graph: LinkedGraph): JoinedGraph {
  const { activities, edges, chemicalLinks, proteinLinks } = graph
  const linkedUids = new Set([
    ...getSharedGraph(graph).activities.map(({ uid }) => uid),
    ...chemicalLinks.flatMap(({ made, used }) => [...made, ...used].map(({ boxUid }) => boxUid)),
    ...proteinLinks.flatMap(({ boxUids }) => boxUids),
  ])
  const nextToLinked = edges
    .map(({ sourceId, targetId }) => [sourceId, targetId])
    .filter(ends => ends.some(uid => linkedUids.has(uid)))
  const uids = new Set([...linkedUids, ...nextToLinked.flat()])
  return {
    activities: activities.filter(({ uid }) => uids.has(uid)),
    edges: edges.filter(({ sourceId, targetId }) => uids.has(sourceId) && uids.has(targetId)),
  }
}
