import { getLinkedMolecules } from './chemicalLinks'
import { getModelIds } from './copies'
import { getLinkedUnits } from './proteinLinks'
import type { LinkedGraph } from './unlinkedModels'

/** What two models have in common. */
export interface ModelPair {
  modelIds: [string, string]
  /** Boxes that both are in. */
  boxUids: string[]
  /** Chemical and protein links between them. */
  linkUids: string[]
}

export const getPairKey = (a: string, b: string) => [a, b].sort().join(' ')

/** Every two models that share a box or have a link, by `getPairKey`. */
export function getModelPairs({ activities, chemicalLinks, proteinLinks }: LinkedGraph) {
  const pairs = new Map<string, ModelPair>()
  const add = (uid: string, kind: 'boxUids' | 'linkUids', modelIds: string[]) => {
    modelIds.toSorted().forEach((first, index, sorted) => {
      for (const second of sorted.slice(index + 1)) {
        const key = getPairKey(first, second)
        const pair = pairs.get(key) ?? { modelIds: [first, second], boxUids: [], linkUids: [] }
        pair[kind].push(uid)
        pairs.set(key, pair)
      }
    })
  }
  for (const box of activities) add(box.uid, 'boxUids', getModelIds(box.activities))
  for (const link of chemicalLinks) add(link.uid, 'linkUids', getModelIds(getLinkedMolecules(link)))
  for (const link of proteinLinks) add(link.uid, 'linkUids', getModelIds(getLinkedUnits(link)))
  return pairs
}
