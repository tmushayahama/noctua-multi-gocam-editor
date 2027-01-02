import { showToast } from '@/@noctua.core/components/toast/toastSlice'
import { useAppDispatch } from '@/app/hooks'
import { getModelErrorMessage, modelApi } from '../slices/modelApiSlice'

/** Read a model from Noctua again. Gives the model, or null when that failed. */
export const useReloadModel = () => {
  const dispatch = useAppDispatch()
  return async (modelId: string) => {
    const { data, error } = await dispatch(
      modelApi.endpoints.getModel.initiate(modelId, { forceRefetch: true, subscribe: false })
    )
    if (data && !error) return data
    const reason = error ? ` ${getModelErrorMessage(error)}` : ''
    dispatch(showToast({ message: `Couldn't reload.${reason}`, severity: 'error' }))
    return null
  }
}
