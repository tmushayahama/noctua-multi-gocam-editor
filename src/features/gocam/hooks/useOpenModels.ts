import { useLocation, useNavigate } from 'react-router-dom'
import { parseModelIds, withModelIds } from '../services/modelIds'

/** The open models. The page address is the only record of them. */
export const useOpenModels = () => {
  const { search } = useLocation()
  const navigate = useNavigate()
  const modelIds = parseModelIds(new URLSearchParams(search).get('ids') ?? '')

  const setModelIds = (ids: string[]) =>
    navigate({ search: withModelIds(search, ids) }, { replace: true })

  return {
    modelIds,
    addModels: (ids: string[]) => setModelIds([...new Set([...modelIds, ...ids])]),
    removeModel: (id: string) => setModelIds(modelIds.filter(modelId => modelId !== id)),
  }
}
