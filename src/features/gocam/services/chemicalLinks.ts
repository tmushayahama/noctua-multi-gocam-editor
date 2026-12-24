import { Relations } from '@/@noctua.core/models/relations'
import type { Activity, GraphNode } from '../models/cam'
import { ActivityType } from '../models/cam'
import type { JoinedGraph } from './joinServices'
import { isOutsideCell } from './joinServices'
import { getFieldKey, getUnitFields } from './unitFields'

/** A molecule in one model, and the unit that makes or uses it there. */
export interface ChemicalEnd {
  molecule: Activity
  /** The circle the molecule is drawn as. */
  boxUid: string
  unit: Activity
  role: 'made' | 'input' | 'activator' | 'inhibitor'
}

/** A chemical that is made in one model and used in another. It is worked out, and in no model. */
export interface ChemicalLink {
  uid: string
  chemical: GraphNode
  location: GraphNode
  made: ChemicalEnd[]
  used: ChemicalEnd[]
}

/** Chemicals so common that they would link nearly every model. From the GO-CAM Collator prototype. */
const COMMON_CHEMICAL_IDS = [
  'CHEBI:15377', // water
  'CHEBI:15378', // H+
  'CHEBI:30616', // ATP
  'CHEBI:15422', // ATP
  'CHEBI:456216', // ADP
  'CHEBI:16761', // ADP
  'CHEBI:43474', // phosphate
  'CHEBI:18367', // phosphate
  'CHEBI:33019', // diphosphate
  'CHEBI:29888', // diphosphate
  'CHEBI:57540', // NAD+
  'CHEBI:57945', // NADH
  'CHEBI:58349', // NADP+
  'CHEBI:57783', // NADPH
  'CHEBI:16526', // carbon dioxide
  'CHEBI:15379', // dioxygen
]

const ROLES: Partial<Record<string, ChemicalEnd['role']>> = {
  [Relations.HAS_OUTPUT]: 'made',
  [Relations.HAS_INPUT]: 'input',
  [Relations.IS_SMALL_MOLECULE_ACTIVATOR_OF]: 'activator',
  [Relations.IS_SMALL_MOLECULE_INHIBITOR_OF]: 'inhibitor',
}

/** Everything that is made or used, by chemical. */
function getEnds({ activities, edges }: JoinedGraph) {
  const all = new Map(
    activities.flatMap(box =>
      box.activities.map(activity => [activity.uid, { activity, boxUid: box.uid }] as const)
    )
  )
  const endsByChemical = new Map<string, ChemicalEnd[]>()
  for (const { id, sourceId, targetId } of edges.flatMap(arrow => arrow.edges)) {
    const role = ROLES[id]
    const ends = [all.get(sourceId)!, all.get(targetId)!]
    const molecule = ends.find(({ activity }) => activity.type === ActivityType.MOLECULE)
    const unit = ends.find(({ activity }) => activity.type === ActivityType.ACTIVITY)
    if (!role || !molecule || !unit) continue
    const { activity, boxUid } = molecule
    const chemicalId = activity.rootNode.id
    // What is released outside one cell is not what another cell takes up there.
    if (COMMON_CHEMICAL_IDS.includes(chemicalId) || isOutsideCell(activity)) continue
    const end = { molecule: activity, boxUid, unit: unit.activity, role }
    endsByChemical.set(chemicalId, [...(endsByChemical.get(chemicalId) ?? []), end])
  }
  return endsByChemical
}

const getPlace = ({ molecule }: ChemicalEnd) => getFieldKey(molecule, 'location')

/** The ends that have a counterpart in another model. */
const pairUp = (ends: ChemicalEnd[], isPair: (made: ChemicalEnd, used: ChemicalEnd) => boolean) => {
  const isLinked = (made: ChemicalEnd, used: ChemicalEnd) =>
    made.molecule.modelId !== used.molecule.modelId && isPair(made, used)
  const allMade = ends.filter(({ role }) => role === 'made')
  const allUsed = ends.filter(({ role }) => role !== 'made')
  return {
    made: allMade.filter(made => allUsed.some(used => isLinked(made, used))),
    used: allUsed.filter(used => allMade.some(made => isLinked(made, used))),
  }
}

/** Chemicals that one model makes and another uses, at the same location. */
export const getChemicalLinks = (graph: JoinedGraph): ChemicalLink[] =>
  [...getEnds(graph)].flatMap(([chemicalId, ends]) =>
    [...new Set(ends.map(getPlace))].filter(Boolean).flatMap(place => {
      const { made, used } = pairUp(
        ends.filter(end => getPlace(end) === place),
        () => true
      )
      // Drawn as one circle already, when molecules are joined.
      if (new Set([...made, ...used].map(({ boxUid }) => boxUid)).size < 2) return []
      const { molecule } = made[0]
      return {
        uid: `chemical ${chemicalId} ${place}`,
        chemical: molecule.rootNode,
        location: getUnitFields(molecule).location[0].node,
        made,
        used,
      }
    })
  )

/** The molecules a link connects. */
export const getLinkedMolecules = ({ made, used }: ChemicalLink) =>
  [...made, ...used].map(({ molecule }) => molecule)

/** Chemicals that would be such a link if the location were not missing on one side. */
export const getChemicalsWithoutLocation = (graph: JoinedGraph) =>
  [...getEnds(graph).values()].flatMap(ends => {
    const { made, used } = pairUp(ends, (a, b) => !getPlace(a) !== !getPlace(b))
    if (made.length === 0) return []
    const boxUids = [...new Set([...made, ...used].map(({ boxUid }) => boxUid))]
    return { chemical: made[0].molecule.rootNode, boxUids }
  })
