import { useGetContributorsQuery } from '@/features/users/slices/contributorsApiSlice'
import { useGetGroupsQuery } from '@/features/users/slices/groupsApiSlice'

/** The names of contributors and groups, by the addresses that identify them. */
export const useUserNames = () => {
  const { data: contributors = [] } = useGetContributorsQuery()
  const { data: groups = [] } = useGetGroupsQuery()

  return {
    contributors,
    groups,
    getContributorNames: (uris: string[]) =>
      uris.map(uri => contributors.find(person => person.uri === uri)?.name ?? uri),
    getGroupNames: (ids: string[]) =>
      ids.map(id => groups.find(group => group.id === id)?.label ?? id),
  }
}
