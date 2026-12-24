import { ENVIRONMENT } from '@/@noctua.core/data/constants'
import apiService from '@/app/store/apiService'
import type { Entity } from '../models/cam'

const speciesApi = apiService.injectEndpoints({
  endpoints: builder => ({
    /** The names of all species that have models in Noctua, by ID. */
    getSpeciesNames: builder.query<Partial<Record<string, string>>, void>({
      query: () => `${ENVIRONMENT.globalBaristaLocation}/search/taxa`,
      transformResponse: ({ taxa = [] }: { taxa?: Entity[] }) =>
        Object.fromEntries(taxa.map(({ id, label }) => [id, label])),
    }),
  }),
})

export const { useGetSpeciesNamesQuery } = speciesApi
