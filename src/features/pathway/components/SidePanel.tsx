import type React from 'react'
import { useMemo } from 'react'
import { SegmentedControl } from '@mantine/core'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import type { GraphModel } from '@/features/gocam/models/cam'
import { getJoinChecks } from '@/features/gocam/services/joinChecks'
import type { JoinedGraph } from '@/features/gocam/services/joinServices'
import { getBoxLabel } from '@/features/gocam/services/joinServices'
import { useGraphOptions } from '../hooks/useGraphOptions'
import type { SidePanelTab } from '../slices/viewSlice'
import { selectBoxes, selectSelectedUids, selectTab, setTab } from '../slices/viewSlice'
import BoxDetails from './BoxDetails'
import ChecksPanel from './ChecksPanel'

interface SidePanelProps {
  graph: JoinedGraph
  models: GraphModel[]
  onShow: (uids: string[]) => void
}

const SidePanel: React.FC<SidePanelProps> = ({ graph, models, onShow }) => {
  const dispatch = useAppDispatch()
  const { joinOptions } = useGraphOptions()
  const tab = useAppSelector(selectTab)
  const selectedUids = useAppSelector(selectSelectedUids)
  const selected = graph.activities.filter(({ uid }) => selectedUids.includes(uid))
  const checks = useMemo(() => getJoinChecks(graph, joinOptions), [graph, joinOptions])

  return (
    <aside className="flex h-full w-80 shrink-0 flex-col border-l border-gray-300 bg-white">
      <SegmentedControl
        className="m-3 shrink-0"
        size="xs"
        value={tab}
        onChange={value => dispatch(setTab(value as SidePanelTab))}
        data={[
          { value: 'details', label: 'Details' },
          { value: 'checks', label: `Checks (${checks.length})` },
        ]}
      />
      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-3">
        {tab === 'checks' ? (
          <ChecksPanel checks={checks} onShow={onShow} />
        ) : selected.length === 0 ? (
          <p className="text-sm text-gray-600">Click a box to see the models behind it.</p>
        ) : selected.length === 1 ? (
          <BoxDetails key={selected[0].uid} box={selected[0]} models={models} />
        ) : (
          <>
            <h3 className="mb-1 text-sm font-bold">{selected.length} selected</h3>
            <ul>
              {selected.map(box => (
                <li key={box.uid} className="border-b border-gray-100">
                  <button
                    type="button"
                    className="w-full py-1.5 text-left text-sm break-words hover:bg-gray-100"
                    onClick={() => dispatch(selectBoxes({ uids: [box.uid] }))}
                  >
                    {getBoxLabel(box)}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </aside>
  )
}

export default SidePanel
