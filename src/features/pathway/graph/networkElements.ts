import { ActivityType } from '@/features/gocam/models/cam'
import { getLinkedMolecules } from '@/features/gocam/services/chemicalLinks'
import { getModelIds } from '@/features/gocam/services/copies'
import { getBoxLabel } from '@/features/gocam/services/joinServices'
import { splitName } from '@/features/gocam/services/names'
import { getLinkedUnits } from '@/features/gocam/services/proteinLinks'
import type { DrawnGraph } from './camCanvas'
import {
  CHEMICAL_LINK_COLOR,
  getEdgeColor,
  NEAR_MISS_COLOR,
  PROTEIN_LINK_COLOR,
  SHARED_COLOR,
} from './colors'
import type { DrawnModel } from './modelBoxes'

export interface NetworkNode {
  id: string
  label: string
  /** What is said of it when the pointer is on it. */
  title: string
  kind: 'model' | 'unit' | 'molecule' | 'chemical'
  /** Across, in pixels. */
  size: number
  modelIds: string[]
}

export interface NetworkEdge {
  id: string
  source: string
  target: string
  label: string
  color: string
  width: number
  isDashed: boolean
  hasArrow: boolean
  /** What a click selects. */
  selects: string[]
  modelIds: string[]
}

export interface NetworkElements {
  nodes: NetworkNode[]
  edges: NetworkEdge[]
}

const MAX_TITLE = 60
/** With more models than this there is no room for titles, only for their numbers. */
const MAX_TITLED = 12

const getCount = (models: number) => (models === 1 ? '1 model' : `${models} models`)

/** Cut between two words. */
const shorten = (text: string) =>
  text.length > MAX_TITLE ? `${text.slice(0, MAX_TITLE).replace(/\s+\S*$/, '')}…` : text

/** A circle per model, and a line between two that share units or have a link. */
export function getModelNetwork(graph: DrawnGraph, models: DrawnModel[]): NetworkElements {
  const unitCounts = new Map<string, number>()
  const shared: { uid: string; modelIds: string[] }[] = [
    ...graph.activities.map(({ uid, activities }) => ({ uid, modelIds: getModelIds(activities) })),
    ...graph.chemicalLinks.map(link => ({
      uid: link.uid,
      modelIds: getModelIds(getLinkedMolecules(link)),
    })),
    ...graph.proteinLinks.map(link => ({
      uid: link.uid,
      modelIds: getModelIds(getLinkedUnits(link)),
    })),
  ]
  for (const { type, activities } of graph.activities) {
    if (type !== ActivityType.ACTIVITY) continue
    for (const id of getModelIds(activities)) unitCounts.set(id, (unitCounts.get(id) ?? 0) + 1)
  }

  const uidsByPair = new Map<string, { ends: [string, string]; uids: string[] }>()
  for (const { uid, modelIds } of shared) {
    const sorted = modelIds.toSorted()
    sorted.forEach((source, index) => {
      for (const target of sorted.slice(index + 1)) {
        const key = `${source} ${target}`
        const pair = uidsByPair.get(key) ?? { ends: [source, target], uids: [] }
        pair.uids.push(uid)
        uidsByPair.set(key, pair)
      }
    })
  }
  return {
    nodes: models.map(({ id, title, index }) => ({
      id,
      label: models.length > MAX_TITLED ? `${index + 1}` : `${index + 1} · ${shorten(title)}`,
      title: `${index + 1} · ${title}`,
      kind: 'model',
      size: Math.min(90, 34 + 9 * Math.sqrt(unitCounts.get(id) ?? 0)),
      modelIds: [id],
    })),
    edges: [...uidsByPair].map(([key, { ends, uids }]) => ({
      id: key,
      source: ends[0],
      target: ends[1],
      label: String(uids.length),
      color: SHARED_COLOR,
      width: Math.min(14, 1 + 1.5 * uids.length),
      isDashed: false,
      hasArrow: false,
      selects: uids,
      modelIds: ends,
    })),
  }
}

/** A circle per unit, molecule and chemical link, with the relations and links between them. */
export function getUnitNetwork(graph: DrawnGraph): NetworkElements {
  const nodes = graph.activities.map((box): NetworkNode => {
    const modelIds = getModelIds(box.activities)
    const isUnit = box.type === ActivityType.ACTIVITY
    return {
      id: box.uid,
      label: splitName(getBoxLabel(box)).name,
      title: `${getBoxLabel(box)} (${getCount(modelIds.length)})`,
      kind: isUnit ? 'unit' : 'molecule',
      size: (isUnit ? 26 : 16) + 6 * Math.sqrt(modelIds.length - 1),
      modelIds,
    }
  })
  const modelIdsOfBox = new Map(nodes.map(({ id, modelIds }) => [id, modelIds]))
  const createDashed = (
    [source, target]: string[],
    id: string,
    color: string,
    selects: string[],
    hasArrow: boolean
  ): NetworkEdge => ({
    id,
    source,
    target,
    label: '',
    color,
    width: 2,
    isDashed: true,
    hasArrow,
    selects,
    modelIds: [source, target].flatMap(uid => modelIdsOfBox.get(uid) ?? []),
  })

  return {
    nodes: [
      ...nodes,
      ...graph.chemicalLinks.map((link): NetworkNode => ({
        id: link.uid,
        label: link.chemical.label,
        title: `${link.chemical.label}, made in one model and used in another`,
        kind: 'chemical',
        size: 18,
        modelIds: getModelIds(getLinkedMolecules(link)),
      })),
    ],
    edges: [
      ...graph.edges.map((edge): NetworkEdge => ({
        id: edge.uid,
        source: edge.sourceId,
        target: edge.targetId,
        label: '',
        color: getEdgeColor(edge.id).line,
        width: 2,
        isDashed: false,
        hasArrow: true,
        selects: [edge.edges[0].uid],
        modelIds: getModelIds(edge.edges),
      })),
      ...graph.chemicalLinks.flatMap(({ uid, made, used }) => [
        ...[...new Set(made.map(({ boxUid }) => boxUid))].map(boxUid =>
          createDashed(
            [boxUid, uid],
            `made ${uid} ${boxUid}`,
            CHEMICAL_LINK_COLOR.line,
            [uid],
            true
          )
        ),
        ...[...new Set(used.map(({ boxUid }) => boxUid))].map(boxUid =>
          createDashed(
            [uid, boxUid],
            `used ${uid} ${boxUid}`,
            CHEMICAL_LINK_COLOR.line,
            [uid],
            true
          )
        ),
      ]),
      ...graph.proteinLinks.map(({ uid, boxUids }) =>
        createDashed(boxUids, uid, PROTEIN_LINK_COLOR.line, [uid], true)
      ),
      ...graph.nearMisses.map(({ uid, boxUids }) =>
        createDashed(boxUids, uid, NEAR_MISS_COLOR.line, boxUids, false)
      ),
    ],
  }
}
