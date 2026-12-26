import type { ChemicalLink } from './chemicalLinks'
import { getLinkedMolecules } from './chemicalLinks'
import { getModelIds } from './copies'
import type { JoinedGraph } from './joinServices'
import { getSharedGraph } from './joinServices'
import type { ProteinLink } from './proteinLinks'
import { getLinkedUnits } from './proteinLinks'

/** The joined models, with the links between them that no model has. */
export interface LinkedGraph extends JoinedGraph {
  chemicalLinks: ChemicalLink[]
  proteinLinks: ProteinLink[]
}

/** The models among these without a shared box or a link. */
export function getUnlinkedModelIds(graph: LinkedGraph, modelIds: string[]) {
  const linkedIds = getModelIds([
    ...getSharedGraph(graph).activities.flatMap(box => box.activities),
    ...graph.chemicalLinks.flatMap(getLinkedMolecules),
    ...graph.proteinLinks.flatMap(getLinkedUnits),
  ])
  return modelIds.filter(id => !linkedIds.includes(id))
}
