import { useEffect } from 'react'
import { useAppDispatch } from '@/app/hooks'
import { listenForChanges } from '../services/noctuaSocket'
import { modelChanged } from '../slices/changesSlice'

/** Keep track of models that are changed in Noctua, but not by this page. */
export const useOutsideChanges = () => {
  const dispatch = useAppDispatch()
  useEffect(() => listenForChanges(modelId => dispatch(modelChanged(modelId))), [dispatch])
}
