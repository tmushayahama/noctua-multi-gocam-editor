/** What models can be found by, by its name in the search of Noctua. */
export type FilterParam =
  'title' | 'gp' | 'term' | 'pmid' | 'taxon' | 'state' | 'group' | 'contributor'

export interface ModelFilter {
  param: FilterParam
  value: string
  /** How it is shown. */
  label: string
}

/** Models have to match all of these. With two of the others, models with either are found. */
const NARROWING: FilterParam[] = ['gp', 'term', 'pmid']

/** Add a filter, in place of what it can't be combined with. */
export const addFilter = (filters: ModelFilter[], added: ModelFilter) => [
  ...filters.filter(
    ({ param, value }) =>
      param !== added.param || (NARROWING.includes(param) && value !== added.value)
  ),
  added,
]
