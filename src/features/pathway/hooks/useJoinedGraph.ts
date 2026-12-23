import { useMemo } from 'react'
import { useAppSelector } from '@/app/hooks'
import { useLoadedModels } from '@/features/gocam/hooks/useLoadedModels'
import { getSharedGraph, joinModels } from '@/features/gocam/services/joinServices'
import { selectSharedOnly } from '../slices/viewSlice'
import { useGraphOptions } from './useGraphOptions'

/** The open models as one graph: all of it, and the part that is drawn. */
export const useJoinedGraph = () => {
  const { models, isLoading } = useLoadedModels()
  const { joinOptions, layout } = useGraphOptions()
  const sharedOnly = useAppSelector(selectSharedOnly)

  const graph = useMemo(() => joinModels(models, joinOptions), [models, joinOptions])
  const drawnGraph = useMemo(
    () => (sharedOnly ? getSharedGraph(graph) : graph),
    [graph, sharedOnly]
  )
  /** What the curator chose to see. Equal when only what is in the models changed. */
  const viewKey = JSON.stringify([joinOptions, layout, sharedOnly, models.map(({ id }) => id)])
  return { models, isLoading, joinOptions, drawnGraph, viewKey }
}
