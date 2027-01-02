import { useMemo } from 'react'
import { useAppSelector } from '@/app/hooks'
import { useListParam } from '@/features/gocam/hooks/useListParam'
import type { JoinOption, JoinRule, MatchRule } from '@/features/gocam/models/joinOptions'
import { DEFAULT_MATCH_RULE, isJoinOption, isMatchRule } from '@/features/gocam/models/joinOptions'
import type { GraphLayout } from '../graph/camCanvas'
import type { GraphView } from '../graph/graphCanvas'
import { selectExceptions } from '../slices/viewSlice'

const isGraphLayout = (name: string): name is GraphLayout =>
  name === 'flow' || name === 'cells' || name === 'models'

const DEFAULT_LAYOUT: GraphLayout = 'models'

const VIEWS: string[] = ['cards', 'boxes', 'network', 'cell', 'table'] satisfies GraphView[]
const isGraphView = (name: string): name is GraphView => VIEWS.includes(name)

const DEFAULT_VIEW: GraphView = 'cards'

/**
 * The join rule, the layout and the viewer. They are in the page address, so a shared link has them. Only what was
 * joined or split by hand is not.
 */
export const useGraphOptions = () => {
  const [views, updateViews] = useListParam('view')
  const [layouts, updateLayouts] = useListParam('layout')
  const [chosen, updateChosen] = useListParam('join')
  const [matches, updateMatches] = useListParam('match')
  const exceptions = useAppSelector(selectExceptions)

  const view = views.find(isGraphView) ?? DEFAULT_VIEW
  const layout = layouts.find(isGraphLayout) ?? DEFAULT_LAYOUT
  const joinRule = useMemo((): JoinRule => {
    const options = chosen.filter(isJoinOption)
    return {
      match: matches.find(isMatchRule) ?? DEFAULT_MATCH_RULE,
      // A unit can only be drawn in one cell, so this layout keeps cell types apart.
      options: [...new Set<JoinOption>(layout === 'cells' ? ['cell', ...options] : options)],
      exceptions,
      isPerCell: layout === 'cells',
    }
  }, [chosen, matches, layout, exceptions])

  const setMatch = (match: MatchRule) =>
    updateMatches(() => (match === DEFAULT_MATCH_RULE ? [] : [match]))

  return {
    view,
    layout,
    joinRule,
    setView: (value: GraphView) => updateViews(() => (value === DEFAULT_VIEW ? [] : [value])),
    setLayout: (value: GraphLayout) =>
      updateLayouts(() => (value === DEFAULT_LAYOUT ? [] : [value])),
    setMatch,
    setJoinRule: ({ match, options }: JoinRule) => {
      setMatch(match)
      updateChosen(() => options)
    },
    toggleJoinOption: (option: JoinOption) =>
      updateChosen(current =>
        current.includes(option) ? current.filter(name => name !== option) : [...current, option]
      ),
  }
}
