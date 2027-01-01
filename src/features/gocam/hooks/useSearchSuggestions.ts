import { useDebouncedValue } from '@mantine/hooks'
import { useSearchTermsQuery } from '@/features/search/slices/termSearchApiSlice'
import { SEARCH_SCOPES } from '../data/searchScopes'
import type { FilterField } from '../models/modelFilters'

const MIN_LENGTH = 3
const MAX_SUGGESTIONS = 5

/** Genes, terms and chemicals with a name like this text. */
export const useSearchSuggestions = (text: string) => {
  const [searched] = useDebouncedValue(text.trim(), 300)
  const options = { skip: searched.length < MIN_LENGTH }
  const genes = useSearchTermsQuery({ text: searched, ...SEARCH_SCOPES.gp }, options)
  const terms = useSearchTermsQuery({ text: searched, ...SEARCH_SCOPES.term }, options)
  const chemicals = useSearchTermsQuery({ text: searched, ...SEARCH_SCOPES.chemical }, options)
  const queries = [genes, terms, chemicals]
  const groups: { label: string; field: FilterField; query: typeof genes }[] = [
    { label: 'Genes and proteins', field: 'gp', query: genes },
    { label: 'GO terms, cells and anatomy', field: 'term', query: terms },
    { label: 'Chemicals', field: 'chemical', query: chemicals },
  ]

  return {
    groups: groups
      .map(({ label, field, query }) => ({
        label,
        field,
        terms: (query.currentData ?? []).slice(0, MAX_SUGGESTIONS),
      }))
      .filter(({ terms }) => terms.length > 0),
    isSearching:
      text.trim().length >= MIN_LENGTH &&
      (searched !== text.trim() || queries.some(({ isFetching }) => isFetching)),
    isError: queries.some(({ isError }) => isError),
  }
}
