import { useDebouncedValue } from '@mantine/hooks'
import { useSearchTermsQuery } from '@/features/search/slices/termSearchApiSlice'
import { RootTypes } from '../models/cam'
import type { FilterParam } from '../models/modelFilters'

const MIN_LENGTH = 3
const MAX_SUGGESTIONS = 5

const GENES = { rootTypeIds: [RootTypes.MOLECULAR_ENTITY], putsModelOrganismsFirst: true }
const TERMS = {
  rootTypeIds: [
    RootTypes.MOLECULAR_FUNCTION,
    RootTypes.BIOLOGICAL_PROCESS,
    RootTypes.CELLULAR_COMPONENT,
    RootTypes.ANATOMICAL_ENTITY,
  ],
}
const CHEMICALS = {
  rootTypeIds: [RootTypes.CHEMICAL_ENTITY],
  excludedRootTypeIds: [RootTypes.MOLECULAR_ENTITY],
}

/** Genes, terms and chemicals with a name like this text. */
export const useSearchSuggestions = (text: string) => {
  const [searched] = useDebouncedValue(text.trim(), 300)
  const options = { skip: searched.length < MIN_LENGTH }
  const genes = useSearchTermsQuery({ text: searched, ...GENES }, options)
  const terms = useSearchTermsQuery({ text: searched, ...TERMS }, options)
  const chemicals = useSearchTermsQuery({ text: searched, ...CHEMICALS }, options)
  const queries = [genes, terms, chemicals]
  const groups: { label: string; param: FilterParam; query: typeof genes }[] = [
    { label: 'Genes and proteins', param: 'gp', query: genes },
    { label: 'GO terms, cells and anatomy', param: 'term', query: terms },
    { label: 'Chemicals', param: 'term', query: chemicals },
  ]

  return {
    groups: groups
      .map(({ label, param, query }) => ({
        label,
        param,
        terms: (query.currentData ?? []).slice(0, MAX_SUGGESTIONS),
      }))
      .filter(({ terms }) => terms.length > 0),
    isSearching:
      text.trim().length >= MIN_LENGTH &&
      (searched !== text.trim() || queries.some(({ isFetching }) => isFetching)),
    isError: queries.some(({ isError }) => isError),
  }
}
