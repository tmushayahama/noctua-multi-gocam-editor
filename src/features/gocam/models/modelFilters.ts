/** What models can be found by, by its name in the search of Noctua. */
export type FilterParam =
  | 'title'
  | 'gp'
  | 'term'
  | 'pmid'
  | 'taxon'
  | 'state'
  | 'group'
  | 'contributor'
  /** Changed on this day or later, and on this day or earlier. */
  | 'date'
  | 'dateend'

export interface ModelFilter {
  param: FilterParam
  value: string
  /** How it is shown. */
  label: string
}

/** Noctua takes only one of each of these. */
const SINGLE: FilterParam[] = ['title', 'date', 'dateend']

/** Add a filter, in place of what it can't be combined with. */
export const addFilter = (filters: ModelFilter[], added: ModelFilter) => [
  ...filters.filter(
    ({ param, value }) =>
      param !== added.param || (!SINGLE.includes(param) && value !== added.value)
  ),
  added,
]
