import { useMemo } from 'react'
import { parseModelIds, stripModelPrefix } from '../services/addressParams'
import { useListParam } from './useListParam'

/** The open models. The page address is the only record of them. */
export const useOpenModels = () => {
  const [ids, updateIds] = useListParam('ids')
  const modelIds = useMemo(() => parseModelIds(ids.join()), [ids])

  return {
    modelIds,
    addModels: (added: string[]) =>
      updateIds(current => [...new Set([...current, ...added].map(stripModelPrefix))]),
    removeModel: (removed: string) =>
      updateIds(current =>
        current.filter(id => stripModelPrefix(id) !== stripModelPrefix(removed))
      ),
  }
}
