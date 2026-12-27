import { ENVIRONMENT } from '@/@noctua.core/data/constants'
import apiService from '@/app/store/apiService'
import type { ModelFilter } from '../models/modelFilters'

export interface FoundModel {
  id: string
  title: string
  state: string
  date: string
  /** IDs of the groups that worked on it. */
  groups: string[]
}

interface ModelSearchArg {
  filters: ModelFilter[]
  /** Leave out models that only have a more specific term. */
  isExact: boolean
  limit: number
}

const modelSearchApi = apiService.injectEndpoints({
  endpoints: builder => ({
    /** The latest models that match, and how many there are in all. */
    searchModels: builder.query<{ models: FoundModel[]; total: number }, ModelSearchArg>({
      async queryFn({ filters, isExact, limit }, _api, _extraOptions, baseQuery) {
        const search = (params: Record<string, string>) =>
          baseQuery(
            `${ENVIRONMENT.globalBaristaLocation}/search/models?${new URLSearchParams([
              ...filters.map(({ param, value }) => [param, value]),
              ...(isExact ? [] : [['expand', '']]),
              ...Object.entries(params),
            ])}`
          )
        // The total has a request of its own. That of a page counts only the page.
        const [page, count] = await Promise.all([
          search({ offset: '0', limit: `${limit}` }),
          search({ count: '' }),
        ])
        const error = page.error ?? count.error
        if (error) return { error }
        return {
          data: {
            models: (page.data as { models?: FoundModel[] }).models ?? [],
            total: (count.data as { n?: number }).n ?? 0,
          },
        }
      },
    }),
  }),
})

export const { useSearchModelsQuery } = modelSearchApi
