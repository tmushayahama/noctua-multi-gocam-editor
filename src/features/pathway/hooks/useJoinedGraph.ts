import { useMemo } from 'react'
import { useAppSelector } from '@/app/hooks'
import { getChemicalLinks } from '@/features/gocam/services/chemicalLinks'
import { getConnectedGraph } from '@/features/gocam/services/connectedGraph'
import { getSharedGraph, joinModels } from '@/features/gocam/services/joinServices'
import { getNearMisses } from '@/features/gocam/services/nearMisses'
import { getProteinLinks } from '@/features/gocam/services/proteinLinks'
import { getUnlinkedModelIds } from '@/features/gocam/services/unlinkedModels'
import type { DrawnGraph } from '../graph/camCanvas'
import {
  selectHidesUnlinked,
  selectHidesUnlinkedUnits,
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
  const hidesUnlinkedUnits = useAppSelector(selectHidesUnlinkedUnits)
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
    const linked = {
      ...graph,
      chemicalLinks: showsChemicalLinks ? getChemicalLinks(graph, drawnModels, joinRule) : [],
      proteinLinks: showsProteinLinks ? getProteinLinks(graph, drawnModels) : [],
    }
    const shown =
      hidesUnlinkedUnits && drawnModels.length > 1
        ? { ...linked, ...getConnectedGraph(linked) }
        : linked
    return {
      ...shown,
      nearMisses: showsNearMisses ? getNearMisses(shown, joinRule, drawnModels) : [],
    }
  }, [
    drawnModels,
    joinRule,
    sharedOnly,
    hidesUnlinkedUnits,
    showsChemicalLinks,
    showsProteinLinks,
    showsNearMisses,
  ])
  /**
   * What the curator chose to see. Equal when only what is in the models changed, or what was joined
   * or split by hand, so the rest stays where it is.
   */
  const choices = [
    joinRule.match,
    joinRule.options.toSorted(),
    view,
    layout,
    showsTerms,
    sharedOnly,
    hidesUnlinkedUnits,
    showsChemicalLinks,
    showsProteinLinks,
  ]
  const drawnIds = drawnModels.map(({ id }) => id)
  const viewKey = JSON.stringify([...choices, drawnIds])
  /** The same whatever the order of the models, so a list of them finds how it was arranged. */
  const storageKey = JSON.stringify([...choices, drawnIds.toSorted()])
  return {
    openModels,
    visibleModels,
    drawnModels,
    unlinkedModelIds,
    isLoading,
    drawnGraph,
    viewKey,
    storageKey,
  }
}
