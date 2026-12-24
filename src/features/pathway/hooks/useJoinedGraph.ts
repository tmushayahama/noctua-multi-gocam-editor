import { useMemo } from 'react'
import { useAppSelector } from '@/app/hooks'
import { getModelIds } from '@/features/gocam/services/copies'
import { getSharedGraph, joinModels } from '@/features/gocam/services/joinServices'
import { selectHidesUnlinked, selectSharedOnly } from '../slices/viewSlice'
import { useGraphOptions } from './useGraphOptions'
import { useVisibleModels } from './useVisibleModels'

/** The open models as one graph: all of it, and the part that is drawn. */
export const useJoinedGraph = () => {
  const { visibleModels, openModels, isLoading } = useVisibleModels()
  const { joinRule, layout } = useGraphOptions()
  const sharedOnly = useAppSelector(selectSharedOnly)
  const hidesUnlinked = useAppSelector(selectHidesUnlinked)

  const unlinkedModelIds = useMemo(() => {
    const shared = getSharedGraph(joinModels(visibleModels, joinRule)).activities
    const linkedIds = getModelIds(shared.flatMap(box => box.activities))
    return visibleModels.map(({ id }) => id).filter(id => !linkedIds.includes(id))
  }, [visibleModels, joinRule])
  const drawnModels = useMemo(
    () =>
      hidesUnlinked
        ? visibleModels.filter(({ id }) => !unlinkedModelIds.includes(id))
        : visibleModels,
    [visibleModels, unlinkedModelIds, hidesUnlinked]
  )
  const graph = useMemo(() => joinModels(drawnModels, joinRule), [drawnModels, joinRule])
  const drawnGraph = useMemo(
    () => (sharedOnly ? getSharedGraph(graph) : graph),
    [graph, sharedOnly]
  )
  /** What the curator chose to see. Equal when only what is in the models changed. */
  const viewKey = JSON.stringify([joinRule, layout, sharedOnly, drawnModels.map(({ id }) => id)])
  return {
    openModels,
    visibleModels,
    drawnModels,
    unlinkedModelIds,
    isLoading,
    drawnGraph,
    viewKey,
  }
}
