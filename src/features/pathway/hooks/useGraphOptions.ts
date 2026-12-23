import { useMemo } from 'react'
import { useListParam } from '@/features/gocam/hooks/useListParam'
import type { JoinOption } from '@/features/gocam/models/joinOptions'
import { isJoinOption } from '@/features/gocam/models/joinOptions'
import type { GraphLayout } from '../graph/camCanvas'

/** The join options and the layout. They are in the page address, so a shared link has them. */
export const useGraphOptions = () => {
  const [layouts, updateLayouts] = useListParam('layout')
  const [chosen, updateChosen] = useListParam('join')

  const layout: GraphLayout = layouts[0] === 'cells' ? 'cells' : 'flow'
  const joinOptions = useMemo(() => {
    const options = chosen.filter(isJoinOption)
    // A unit can only be drawn in one cell, so this layout keeps cell types apart.
    return [...new Set<JoinOption>(layout === 'cells' ? ['cell', ...options] : options)]
  }, [chosen, layout])

  return {
    layout,
    joinOptions,
    setLayout: (value: GraphLayout) => updateLayouts(() => (value === 'cells' ? ['cells'] : [])),
    toggleJoinOption: (option: JoinOption) =>
      updateChosen(current =>
        current.includes(option) ? current.filter(name => name !== option) : [...current, option]
      ),
  }
}
