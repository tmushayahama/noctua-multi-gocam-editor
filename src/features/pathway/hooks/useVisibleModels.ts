import { useMemo } from 'react'
import { useAppSelector } from '@/app/hooks'
import { useLoadedModels } from '@/features/gocam/hooks/useLoadedModels'
import { selectHiddenModelIds } from '../slices/viewSlice'

/** The open models without those the curator has hidden. */
export const useVisibleModels = () => {
  const { models, isLoading } = useLoadedModels()
  const hiddenModelIds = useAppSelector(selectHiddenModelIds)
  const visibleModels = useMemo(
    () => models.filter(({ id }) => !hiddenModelIds.includes(id)),
    [models, hiddenModelIds]
  )
  return { visibleModels, openModels: models, isLoading }
}
