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
  /** The addresses that identify who worked on it. */
  contributors: string[]
}

interface ModelSearchArg {
  filters: ModelFilter[]
  /** Leave out models that only have a more specific term. */
  isExact: boolean
  limit: number
}

const SEARCH_URL = `${ENVIRONMENT.globalBaristaLocation}/search/models`

const modelSearchApi = apiService.injectEndpoints({
  endpoints: builder => ({
    /** The latest models that match, and how many there are in all. */
    searchModels: builder.query<{ models: FoundModel[]; total: number }, ModelSearchArg>({
      async queryFn({ filters, isExact, limit }, _api, _extraOptions, baseQuery) {
        const hasOnlyEnd =
          filters.some(({ param }) => param === 'dateend') &&
          !filters.some(({ param }) => param === 'date')
        const search = (params: Record<string, string>) =>
          baseQuery(
            `${SEARCH_URL}?${new URLSearchParams([
              ...filters.map(({ param, value }) => [param, value]),
              // Noctua ignores the end of a period without a start.
              ...(hasOnlyEnd ? [['date', '1900-01-01']] : []),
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
    /** What the search knows of one model, such as who worked on it. */
    getModelSummary: builder.query<FoundModel | null, string>({
      query: modelId => `${SEARCH_URL}?${new URLSearchParams({ id: modelId })}`,
      transformResponse: ({ models }: { models?: FoundModel[] }) => models?.[0] ?? null,
    }),
  }),
})

export const { useSearchModelsQuery, useGetModelSummaryQuery } = modelSearchApi
