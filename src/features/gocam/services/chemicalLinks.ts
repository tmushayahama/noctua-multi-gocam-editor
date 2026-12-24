import { Relations } from '@/@noctua.core/models/relations'
import { CURRENCY_CHEMICAL_IDS } from '../data/currencyChemicals'
import type { Activity, GraphModel, GraphNode } from '../models/cam'
import { ActivityType } from '../models/cam'
import type { JoinedGraph } from './joinServices'
import { getSpeciesIds, shareSpecies } from './joinServices'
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
    if (CURRENCY_CHEMICAL_IDS.includes(chemicalId)) continue
    const end = { molecule: activity, boxUid, unit: unit.activity, role }
    endsByChemical.set(chemicalId, [...(endsByChemical.get(chemicalId) ?? []), end])
  }
  return endsByChemical
}

const getPlace = ({ molecule }: ChemicalEnd) => getFieldKey(molecule, 'location')

/**
 * The ends that have a counterpart in another model of the same species, by the species of the model
 * that makes the chemical.
 */
function pairUp(
  ends: ChemicalEnd[],
  models: GraphModel[],
  isPair: (made: ChemicalEnd, used: ChemicalEnd) => boolean
) {
  const isLinked = (made: ChemicalEnd, used: ChemicalEnd) => {
    const [a, b] = [made.molecule.modelId, used.molecule.modelId]
    return a !== b && shareSpecies(a, b, models) && isPair(made, used)
  }
  const getSpecies = ({ molecule }: ChemicalEnd) => getSpeciesIds(molecule.modelId, models).join()
  const allUsed = ends.filter(({ role }) => role !== 'made')
  const allMade = ends.filter(
    end => end.role === 'made' && allUsed.some(used => isLinked(end, used))
  )
  return [...new Set(allMade.map(getSpecies))].map(species => {
    const made = allMade.filter(end => getSpecies(end) === species)
    return { species, made, used: allUsed.filter(used => made.some(end => isLinked(end, used))) }
  })
}

/** Chemicals that one model makes and another uses, at the same location. */
export const getChemicalLinks = (graph: JoinedGraph, models: GraphModel[]): ChemicalLink[] =>
  [...getEnds(graph)].flatMap(([chemicalId, ends]) =>
    [...new Set(ends.map(getPlace))].filter(Boolean).flatMap(place =>
      pairUp(
        ends.filter(end => getPlace(end) === place),
        models,
        () => true
      ).flatMap(({ species, made, used }) => {
        // Drawn as one circle already, when molecules are joined.
        if (new Set([...made, ...used].map(({ boxUid }) => boxUid)).size < 2) return []
        const { molecule } = made[0]
        return {
          uid: `chemical ${chemicalId} ${place} ${species}`,
          chemical: molecule.rootNode,
          location: getUnitFields(molecule).location[0].node,
          made,
          used,
        }
      })
    )
  )

/** The molecules a link connects. */
export const getLinkedMolecules = ({ made, used }: ChemicalLink) =>
  [...made, ...used].map(({ molecule }) => molecule)

/** Chemicals that would be such a link if the location were not missing on one side. */
export const getChemicalsWithoutLocation = (graph: JoinedGraph, models: GraphModel[]) =>
  [...getEnds(graph).values()].flatMap(ends => {
    const groups = pairUp(ends, models, (a, b) => !getPlace(a) !== !getPlace(b))
    if (groups.length === 0) return []
    const boxUids = groups.flatMap(({ made, used }) => [...made, ...used]).map(end => end.boxUid)
    return { chemical: ends[0].molecule.rootNode, boxUids: [...new Set(boxUids)] }
  })
