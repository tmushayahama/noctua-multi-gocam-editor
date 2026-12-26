import { useLocalStorage } from '@mantine/hooks'
import { useNavigate } from 'react-router-dom'
import type { ListedModel, SavedList } from '../models/savedList'
import { stripModelPrefix, withListParam } from '../services/addressParams'

/** The lists of models kept in this browser. Noctua has no place for them. */
export const useSavedLists = () => {
  const [lists, setLists] = useLocalStorage<SavedList[]>({
    key: 'multi-gocam-lists',
    defaultValue: [],
    getInitialValueInEffect: false,
  })
  const navigate = useNavigate()

  return {
    lists,
    /** In place of the list with the same name, if there is one. */
    saveList: (name: string, models: ListedModel[], view = '') => {
      const list = { name, models, view, savedAt: new Date().toISOString() }
      setLists(current => [list, ...current.filter(other => other.name !== name)])
    },
    deleteList: (name: string) => setLists(current => current.filter(list => list.name !== name)),
    /** In place of the open models. The browser's Back button brings those back. */
    openList: ({ models, view }: SavedList) => {
      const ids = models.map(({ id }) => stripModelPrefix(id))
      navigate({ search: withListParam(view, 'ids', ids) })
    },
  }
}
