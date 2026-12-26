import { Relations } from '@/@noctua.core/models/relations'
import { CURRENCY_CHEMICAL_IDS } from '../data/currencyChemicals'
import type { Activity, GraphModel, GraphNode } from '../models/cam'
import { ActivityType } from '../models/cam'
import type { JoinRule } from '../models/joinOptions'
import type { JoinedGraph } from './joinServices'
import { getSharedSpecies, isOutsideCell } from './joinServices'
import type { NearMiss } from './nearMisses'
import { getFieldKey, getTermKey, getTermLabel, getUnitFields } from './unitFields'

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
  /** Where models say it is. Several only when locations don't have to match. */
  locations: GraphNode[]
  /** The cell type it is in. Empty outside the cell, and when no model gives one. */
  cellType: string
  made: ChemicalEnd[]
  used: ChemicalEnd[]
}

const ROLES: Partial<Record<string, ChemicalEnd['role']>> = {
  [Relations.HAS_OUTPUT]: 'made',
  [Relations.HAS_INPUT]: 'input',
  [Relations.IS_SMALL_MOLECULE_ACTIVATOR_OF]: 'activator',
  [Relations.IS_SMALL_MOLECULE_INHIBITOR_OF]: 'inhibitor',
}

/** The nearest one: "ON-bipolar cell" when that is part of a cone bipolar cell. Empty when not given. */
const getCellType = (activity: Activity) =>
  getUnitFields(activity)
    .cellType.slice(0, 1)
    .map(({ node }) => getTermLabel(node))
    .join()

/** An end, with what is known about where its molecule is. */
interface PlacedEnd extends ChemicalEnd {
  location: string
  isOutside: boolean
  /** Its own cell type, or else those of the units that make or use it. Those can be several. */
  cellTypes: string[]
}

/**
 * Currency chemicals only count when a unit uses them for something specific: as a regulator, or as its
 * only input or its only output.
 */
function isSpecific({ molecule, unit, role }: ChemicalEnd) {
  if (!CURRENCY_CHEMICAL_IDS.includes(molecule.rootNode.id)) return true
  if (role === 'activator' || role === 'inhibitor') return true
  const { inputs, outputs } = getUnitFields(unit)
  const terms = (role === 'made' ? outputs : inputs).map(({ node }) => getTermKey(node))
  return new Set(terms).size === 1
}

/** Everything that is made or used, by chemical. */
function getEnds({ activities, edges }: JoinedGraph) {
  const all = new Map(
    activities.flatMap(box =>
      box.activities.map(activity => [activity.uid, { activity, boxUid: box.uid }] as const)
    )
  )
  const ends = edges
    .flatMap(arrow => arrow.edges)
    .flatMap(({ id, sourceId, targetId }): ChemicalEnd[] => {
      const role = ROLES[id]
      const both = [all.get(sourceId)!, all.get(targetId)!]
      const molecule = both.find(({ activity }) => activity.type === ActivityType.MOLECULE)
      const unit = both.find(({ activity }) => activity.type === ActivityType.ACTIVITY)
      if (!role || !molecule || !unit) return []
      return [{ molecule: molecule.activity, boxUid: molecule.boxUid, unit: unit.activity, role }]
    })
  const unitCellTypes = new Map<string, Set<string>>()
  for (const { molecule, unit } of ends) {
    const cellTypes = unitCellTypes.get(molecule.uid) ?? new Set()
    unitCellTypes.set(molecule.uid, cellTypes)
    const cellType = getCellType(unit)
    if (cellType) cellTypes.add(cellType)
  }
  const placedEnds = ends.filter(isSpecific).map((end): PlacedEnd => {
    const { molecule } = end
    const ownCellType = getCellType(molecule)
    return {
      ...end,
      location: getFieldKey(molecule, 'location'),
      isOutside: isOutsideCell(molecule),
      cellTypes: ownCellType ? [ownCellType] : [...unitCellTypes.get(molecule.uid)!],
    }
  })
  return [...Map.groupBy(placedEnds, ({ molecule }) => molecule.rootNode.id).values()]
}

/** A chemical that one model makes and another uses, and where that is as far as the models say. */
interface ChemicalPair {
  made: PlacedEnd
  used: PlacedEnd
  species: string
  /** Only when locations have to match. */
  location: string
  cellType: string
  /** Why it is no link after all. */
  problem?: 'Cell type differs' | 'Cell type unclear'
}

const unique = <T>(items: T[]) => [...new Set(items)]

/** The value, when all that is given is the same. */
const getOnly = (values: string[]) => {
  const given = unique(values.filter(Boolean))
  return given.length === 1 ? given[0] : ''
}

/** Whether two molecules can be in the same location. One without a location can be anywhere. */
const canMeet = (a: PlacedEnd, b: PlacedEnd, { options }: JoinRule) =>
  !options.includes('location') || !a.location || !b.location || a.location === b.location

/** Pairs of ends of one chemical, in models that share a species. */
function getPairs(ends: PlacedEnd[], models: GraphModel[], rule: JoinRule): ChemicalPair[] {
  const getSpecies = (a: PlacedEnd, b: PlacedEnd) =>
    getSharedSpecies(a.molecule.modelId, b.molecule.modelId, models)

  // What a model doesn't say about the cell type can follow from the other models.
  const possibleCellTypes = new Map(
    ends.map(end => {
      const others = ends.filter(
        other =>
          !other.isOutside &&
          other.cellTypes.length === 1 &&
          canMeet(end, other, rule) &&
          getSpecies(end, other) !== null
      )
      const fromOthers = unique(others.flatMap(({ cellTypes }) => cellTypes))
      return [end, end.cellTypes.length > 0 ? end.cellTypes : fromOthers]
    })
  )
  const compareCellTypes = (made: PlacedEnd, used: PlacedEnd) => {
    if (made.isOutside || used.isOutside) {
      // There are no cell types there. A molecule without a location can be there too.
      const inside = [made, used].filter(({ isOutside, location }) => !isOutside && location)
      return { cellType: getOnly(inside.flatMap(({ cellTypes }) => cellTypes)) }
    }
    const [a, b] = [made, used].map(end => possibleCellTypes.get(end)!)
    if (made.cellTypes.length + used.cellTypes.length > 0) {
      if (a.length > 0 && b.length > 0 && !a.some(cellType => b.includes(cellType)))
        return { cellType: '', problem: 'Cell type differs' as const }
      if (a.length > 1 || b.length > 1)
        return { cellType: '', problem: 'Cell type unclear' as const }
    }
    return { cellType: getOnly([...a, ...b]) }
  }

  return ends
    .filter(({ role }) => role === 'made')
    .flatMap(made =>
      ends.flatMap((used): ChemicalPair[] => {
        const species = getSpecies(made, used)
        if (used.role === 'made' || made.molecule.modelId === used.molecule.modelId) return []
        if (species === null || !canMeet(made, used, rule)) return []
        const location = rule.options.includes('location') ? made.location || used.location : ''
        return [{ made, used, species, location, ...compareCellTypes(made, used) }]
      })
    )
}

const countKnown = ({ location, cellType }: ChemicalPair) =>
  Number(location !== '') + Number(cellType !== '')

/** The pairs of each place, so that what is in two places or two cell types is never connected. */
function groupByPlace(pairs: ChemicalPair[]): ChemicalPair[][] {
  const groups = [
    ...Map.groupBy(pairs, ({ species, location, cellType }) =>
      [species, location, cellType].join('|')
    ).values(),
  ].sort((a, b) => countKnown(b[0]) - countKnown(a[0]))
  // Two molecules that say less than others can be together with those already.
  return groups.reduce<ChemicalPair[][]>((places, group) => {
    const rest = group.filter(
      ({ made, used }) =>
        !places.some(
          place => place.some(pair => pair.made === made) && place.some(pair => pair.used === used)
        )
    )
    return rest.length > 0 ? [...places, rest] : places
  }, [])
}

/** Chemicals that one model makes and another uses. */
export const getChemicalLinks = (
  graph: JoinedGraph,
  models: GraphModel[],
  rule: JoinRule
): ChemicalLink[] =>
  getEnds(graph).flatMap(ends =>
    groupByPlace(getPairs(ends, models, rule).filter(({ problem }) => !problem)).flatMap(pairs => {
      const [{ species, location, cellType }] = pairs
      const made = unique(pairs.map(pair => pair.made))
      const used = unique(pairs.map(pair => pair.used))
      // Drawn as one circle already, when molecules are joined.
      if (new Set([...made, ...used].map(({ boxUid }) => boxUid)).size < 2) return []
      const { rootNode } = made[0].molecule
      const locations = [...made, ...used]
        .flatMap(({ molecule }) => getUnitFields(molecule).location)
        .map(({ node }): [string, GraphNode] => [getTermKey(node), node])
      return {
        uid: `chemical ${[rootNode.id, location, cellType, species].join('|')}`,
        chemical: rootNode,
        locations: [...new Map(locations).values()],
        cellType,
        made,
        used,
      }
    })
  )

/** The molecules a link connects. */
export const getLinkedMolecules = ({ made, used }: ChemicalLink) =>
  [...made, ...used].map(({ molecule }) => molecule)

/** "in cytosol, retinal rod cell". Empty when no model says where the chemical is. */
export const getPlaceLabel = ({ locations, cellType }: ChemicalLink) => {
  const location =
    locations.length > 1 ? `${locations.length} locations` : locations.map(getTermLabel).join()
  const places = [location, cellType].filter(Boolean)
  return places.length > 0 ? `in ${places.join(', ')}` : ''
}

export const lacksLocation = (molecule: Activity) => getUnitFields(molecule).location.length === 0

interface UnlinkedChemical {
  chemical: GraphNode
  reason: NonNullable<ChemicalPair['problem']>
  boxUids: string[]
}

/** Chemicals that one model makes and another uses, but that the cell type keeps from linking. */
export const getUnlinkedChemicals = (
  graph: JoinedGraph,
  models: GraphModel[],
  rule: JoinRule
): UnlinkedChemical[] =>
  getEnds(graph).flatMap(ends => {
    const pairs = getPairs(ends, models, rule)
    return (['Cell type differs', 'Cell type unclear'] as const).flatMap(reason => {
      const apart = pairs.filter(({ problem }) => problem === reason)
      const boxUids = unique(apart.flatMap(({ made, used }) => [made.boxUid, used.boxUid]))
      return boxUids.length > 0 ? { chemical: ends[0].molecule.rootNode, reason, boxUids } : []
    })
  })

/** From each molecule that could be in several cell types, a line to one molecule in each. */
export function getChemicalNearMisses(
  graph: JoinedGraph,
  models: GraphModel[],
  rule: JoinRule
): NearMiss[] {
  const nearMisses = new Map<string, NearMiss>()
  for (const { made, used, problem } of getEnds(graph).flatMap(ends =>
    getPairs(ends, models, rule)
  )) {
    if (problem !== 'Cell type unclear' || made.boxUid === used.boxUid) continue
    const [unclear, other] = made.cellTypes.length === 1 ? [used, made] : [made, used]
    const uid = `near-miss ${unclear.boxUid} ${other.cellTypes.join()}`
    if (nearMisses.has(uid)) continue
    nearMisses.set(uid, { uid, boxUids: [unclear.boxUid, other.boxUid], reasons: [problem] })
  }
  return [...nearMisses.values()]
}
