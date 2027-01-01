import type { TermScope } from '@/features/search/slices/termSearchApiSlice'
import { RootTypes } from '../models/cam'

/** Which terms each field of the model search offers, as on the landing page of Noctua. */
export const SEARCH_SCOPES = {
  /** Functions, processes, locations, cell types, anatomy and life stages. */
  term: {
    rootTypeIds: [
      RootTypes.MOLECULAR_FUNCTION,
      RootTypes.BIOLOGICAL_PROCESS,
      RootTypes.CELLULAR_COMPONENT,
      RootTypes.ANATOMICAL_ENTITY,
      RootTypes.LIFE_CYCLE_STAGE,
    ],
  },
  obsolete: { isObsolete: true },
  gp: { rootTypeIds: [RootTypes.MOLECULAR_ENTITY], putsModelOrganismsFirst: true },
  chemical: {
    rootTypeIds: [RootTypes.CHEMICAL_ENTITY],
    excludedRootTypeIds: [RootTypes.MOLECULAR_ENTITY],
  },
} satisfies Record<string, TermScope>
