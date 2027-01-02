import { describe, expect, it } from 'vitest'
import { Relations } from '@/@noctua.core/models/relations'
import { ActivityType, RootTypes } from '@/features/gocam/models/cam'
import { DEFAULT_MATCH_RULE } from '@/features/gocam/models/joinOptions'
import { transformGraphData } from '@/features/gocam/services/graphServices'
import { joinModels } from '@/features/gocam/services/joinServices'

/** One unit with a chemical as input, whose location is in a cell type and an anatomy. */
const createModel = (number: number, places: ['cell', 'organ'] | ['organ', 'cell']) => {
  const uid = (name: string) => `${number} ${name}`
  const types = {
    function: ['GO:1', RootTypes.MOLECULAR_FUNCTION],
    gene: ['UniProtKB:1', RootTypes.MOLECULAR_ENTITY],
    chemical: ['CHEBI:1', RootTypes.CHEMICAL_ENTITY],
    location: ['GO:2', RootTypes.CELLULAR_COMPONENT],
    cell: ['CL:1', 'CL:0000000'],
    organ: ['UBERON:1', RootTypes.ANATOMICAL_ENTITY],
  }
  const facts = [
    ['function', Relations.ENABLED_BY, 'gene'],
    ['function', Relations.HAS_INPUT, 'chemical'],
    ['chemical', Relations.LOCATED_IN, 'location'],
    ...places.map(place => ['location', Relations.PART_OF, place]),
  ]
  return transformGraphData({
    id: `gomodel:${number}`,
    individuals: Object.entries(types).map(([name, [id, root]]) => ({
      id: uid(name),
      type: [{ type: 'class', id, label: name }],
      'root-type': [{ id: root }],
    })),
    facts: facts.map(([from, property, to]) => ({ subject: uid(from), property, object: uid(to) })),
  })
}

describe('joining molecules', () => {
  it('does not depend on the order in which Noctua gives the places', () => {
    const models = [createModel(1, ['cell', 'organ']), createModel(2, ['organ', 'cell'])]
    const { activities } = joinModels(models, { match: DEFAULT_MATCH_RULE, options: ['molecules'] })
    const molecules = activities.filter(({ type }) => type === ActivityType.MOLECULE)
    expect(molecules).toHaveLength(1)
  })
})
