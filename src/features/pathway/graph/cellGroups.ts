import { ActivityType } from '@/features/gocam/models/cam'
import type { JoinedActivity, JoinedEdge } from '@/features/gocam/services/joinServices'
import { isOutsideCell } from '@/features/gocam/services/joinServices'
import { getCellTypeLabel, getTermLabel, getUnitFields } from '@/features/gocam/services/unitFields'

/** Where a unit or molecule goes in the cell type layout. No cell means outside the boxes. */
export interface CellPlace {
  cell: string
  organelle: string
}

const OUTSIDE: CellPlace = { cell: '', organelle: '' }

/** The place of every box. Units of a box are in the same cell type, which this layout requires. */
export function getCellPlaces(activities: JoinedActivity[], edges: JoinedEdge[]) {
  const places = new Map<string, CellPlace>()
  for (const { uid, type, activities: units } of activities) {
    if (type !== ActivityType.ACTIVITY) continue
    const cell = getCellTypeLabel(units[0])
    const organelle = getUnitFields(units[0])
      .location.map(({ node }) => getTermLabel(node))
      .join(', ')
    places.set(uid, cell ? { cell, organelle } : OUTSIDE)
  }

  const neighborCells = new Map<string, Set<string>>()
  const addNeighbor = (moleculeUid: string, unitUid: string) => {
    const place = places.get(unitUid)
    if (!place) return
    neighborCells.set(moleculeUid, (neighborCells.get(moleculeUid) ?? new Set()).add(place.cell))
  }
  for (const { sourceId, targetId } of edges) {
    addNeighbor(sourceId, targetId)
    addNeighbor(targetId, sourceId)
  }

  for (const { uid, type, activities: molecules } of activities) {
    if (type !== ActivityType.MOLECULE) continue
    const ownCell = getCellTypeLabel(molecules[0])
    const [neighborCell = '', ...otherCells] = neighborCells.get(uid) ?? []
    const cell = isOutsideCell(molecules[0]) || otherCells.length > 0 ? '' : neighborCell
    places.set(uid, { cell: ownCell || cell, organelle: '' })
  }
  return places
}
