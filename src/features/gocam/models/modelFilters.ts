/** What models can be found by. Each has its own field, as on the landing page of Noctua. */
export type FilterField =
  | 'term'
  | 'obsolete'
  | 'gp'
  | 'chemical'
  | 'pmid'
  | 'taxon'
  | 'contributor'
  | 'group'
  /** Changed on this day. */
  | 'exactdate'
  /** Changed on this day or later, and on this day or earlier. */
  | 'date'
  | 'dateend'
  | 'id'
  | 'title'
  | 'state'

export interface ModelFilter {
  field: FilterField
  value: string
  /** How it is shown. */
  label: string
}

/** Noctua takes only one of each of these. */
const SINGLE: FilterField[] = ['title', 'exactdate', 'date', 'dateend']

/** What a filter takes the place of. Noctua ignores a period when it also gets an exact date. */
const isReplaced = (filter: ModelFilter, { field, value }: ModelFilter) => {
  if (filter.field === field) return SINGLE.includes(field) || filter.value === value
  if (field === 'exactdate') return filter.field === 'date' || filter.field === 'dateend'
  return filter.field === 'exactdate' && (field === 'date' || field === 'dateend')
}

/** Add a filter, in place of what it can't be combined with. */
export const addFilter = (filters: ModelFilter[], added: ModelFilter) => [
  ...filters.filter(filter => !isReplaced(filter, added)),
  added,
]
