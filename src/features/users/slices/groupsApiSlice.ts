import { ENVIRONMENT } from '@/@noctua.core/data/constants'
import apiService from '@/app/store/apiService'
import type { Group } from '../models/contributor'

const groupsApi = apiService.injectEndpoints({
  endpoints: builder => ({
    /** All groups that work in Noctua. */
    getGroups: builder.query<Group[], void>({
      query: () => `${ENVIRONMENT.globalBaristaLocation}/groups`,
    }),
  }),
})

export const { useGetGroupsQuery } = groupsApi
