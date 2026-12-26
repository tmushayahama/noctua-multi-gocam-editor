import { ENVIRONMENT } from '@/@noctua.core/data/constants'
import apiService from '@/app/store/apiService'
import type { Contributor } from '../models/contributor'

const contributorsApi = apiService.injectEndpoints({
  endpoints: builder => ({
    /** Everyone who works in Noctua. */
    getContributors: builder.query<Contributor[], void>({
      query: () => `${ENVIRONMENT.globalBaristaLocation}/users`,
      transformResponse: (users: { uri: string; nickname?: string }[]) =>
        users.map(({ uri, nickname }) => ({ uri, name: nickname })),
    }),
  }),
})

export const { useGetContributorsQuery } = contributorsApi
