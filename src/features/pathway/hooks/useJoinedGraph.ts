import { useMemo } from 'react'
import { useAppSelector } from '@/app/hooks'
import { getChemicalLinks } from '@/features/gocam/services/chemicalLinks'
import { getSharedGraph, joinModels } from '@/features/gocam/services/joinServices'
import { getNearMisses } from '@/features/gocam/services/nearMisses'
import { getProteinLinks } from '@/features/gocam/services/proteinLinks'
import { getUnlinkedModelIds } from '@/features/gocam/services/unlinkedModels'
import type { DrawnGraph } from '../graph/camCanvas'
import {
  selectHidesUnlinked,
  selectSharedOnly,
  selectShowsChemicalLinks,
  selectShowsNearMisses,
  selectShowsProteinLinks,
  selectShowsTerms,
} from '../slices/viewSlice'
import { useGraphOptions } from './useGraphOptions'
import { useVisibleModels } from './useVisibleModels'

/** The open models as one graph: all of it, and the part that is drawn. */
export const useJoinedGraph = () => {
  const { visibleModels, openModels, isLoading } = useVisibleModels()
  const { joinRule, layout, view } = useGraphOptions()
  const sharedOnly = useAppSelector(selectSharedOnly)
  const hidesUnlinked = useAppSelector(selectHidesUnlinked)
  const showsChemicalLinks = useAppSelector(selectShowsChemicalLinks)
  const showsProteinLinks = useAppSelector(selectShowsProteinLinks)
  const showsNearMisses = useAppSelector(selectShowsNearMisses)
  const showsTerms = useAppSelector(selectShowsTerms)

  const unlinkedModelIds = useMemo(() => {
    // A single model has nothing to be connected to.
    if (visibleModels.length < 2) return []
    const graph = joinModels(visibleModels, joinRule)
    return getUnlinkedModelIds(
      {
        ...graph,
        chemicalLinks: showsChemicalLinks ? getChemicalLinks(graph, visibleModels, joinRule) : [],
        proteinLinks: showsProteinLinks ? getProteinLinks(graph, visibleModels) : [],
      },
      visibleModels.map(({ id }) => id)
    )
  }, [visibleModels, joinRule, showsChemicalLinks, showsProteinLinks])
  const drawnModels = useMemo(
    () =>
      hidesUnlinked
        ? visibleModels.filter(({ id }) => !unlinkedModelIds.includes(id))
        : visibleModels,
    [visibleModels, unlinkedModelIds, hidesUnlinked]
  )
  const drawnGraph = useMemo((): DrawnGraph => {
    const joined = joinModels(drawnModels, joinRule)
    const graph = sharedOnly ? getSharedGraph(joined) : joined
    return {
      ...graph,
      chemicalLinks: showsChemicalLinks ? getChemicalLinks(graph, drawnModels, joinRule) : [],
      proteinLinks: showsProteinLinks ? getProteinLinks(graph, drawnModels) : [],
      nearMisses: showsNearMisses ? getNearMisses(graph, joinRule, drawnModels) : [],
    }
  }, [drawnModels, joinRule, sharedOnly, showsChemicalLinks, showsProteinLinks, showsNearMisses])
  /**
   * What the curator chose to see. Equal when only what is in the models changed, or what was joined
   * or split by hand, so the rest stays where it is.
   */
  const viewKey = JSON.stringify([
    joinRule.match,
    joinRule.options,
    view,
    layout,
    showsTerms,
    sharedOnly,
    showsChemicalLinks,
    showsProteinLinks,
    drawnModels.map(({ id }) => id),
  ])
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
