import { useEffect } from 'react'
import { useAppDispatch } from '@/app/hooks'
import { listenForChanges } from '../services/noctuaSocket'
import { modelsChanged } from '../slices/changesSlice'
import { modelApi } from '../slices/modelApiSlice'

/** Keep track of models that are changed in Noctua, but not by this page. */
export const useOutsideChanges = () => {
  const dispatch = useAppDispatch()
  useEffect(
    () =>
      listenForChanges({
        onChange: modelId => dispatch(modelsChanged([modelId])),
        // Nobody told this page what changed in the meantime, so it can be any of them.
        onReconnect: () =>
          dispatch((_, getState) => {
            const modelIds = modelApi.util.selectCachedArgsForQuery(getState(), 'getModel')
            dispatch(modelsChanged(modelIds))
          }),
      }),
    [dispatch]
  )
}
