import { shallowEqual } from 'react-redux'
import { useAppSelector } from '@/app/hooks'
import { selectModelResult } from '../slices/modelApiSlice'
import { useOpenModels } from './useOpenModels'

/** The open models that have been read. The rows of the models panel do the reading. */
export const useLoadedModels = () => {
  const { modelIds } = useOpenModels()
  // Compared one by one, so `models` only changes when a model does.
  const models = useAppSelector(
    state => modelIds.flatMap(id => selectModelResult(id)(state).data ?? []),
    shallowEqual
  )
  const isLoading = useAppSelector(state =>
    modelIds.some(id => {
      const { isUninitialized, isLoading } = selectModelResult(id)(state)
      return isUninitialized || isLoading
    })
  )
  return { models, isLoading }
}
