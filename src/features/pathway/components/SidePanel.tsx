import type React from 'react'
import { useMemo } from 'react'
import { SegmentedControl } from '@mantine/core'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { SelectionActions } from '@/features/editing/components/EditActions'
import type { GraphModel } from '@/features/gocam/models/cam'
import { getJoinChecks } from '@/features/gocam/services/joinChecks'
import { findArrow, findBoxes, getBoxLabel } from '@/features/gocam/services/joinServices'
import { getNearMiss } from '@/features/gocam/services/nearMisses'
import type { DrawnGraph } from '../graph/camCanvas'
import { useGraphOptions } from '../hooks/useGraphOptions'
import type { SidePanelTab } from '../slices/viewSlice'
import { selectSelectedUids, selectTab, setSelection, setTab } from '../slices/viewSlice'
import ArrowDetails from './ArrowDetails'
import BoxDetails from './BoxDetails'
import ChecksPanel from './ChecksPanel'
import ChemicalLinkDetails from './ChemicalLinkDetails'
import NearMissDetails from './NearMissDetails'

interface SidePanelProps {
  graph: DrawnGraph
  models: GraphModel[]
  onShow: (uids: string[]) => void
}

const SidePanel: React.FC<SidePanelProps> = ({ graph, models, onShow }) => {
  const dispatch = useAppDispatch()
  const { joinRule } = useGraphOptions()
  const tab = useAppSelector(selectTab)
  const selectedUids = useAppSelector(selectSelectedUids)
  // In the order they were selected, which is the direction of a new relation.
  const selected = [...new Set(selectedUids.flatMap(uid => findBoxes(graph, [uid])))]
  const arrow = findArrow(graph, selectedUids)
  const chemicalLink = graph.chemicalLinks.find(({ uid }) => selectedUids.includes(uid))
  const [first, second] = selected
  const nearMiss = selected.length === 2 && getNearMiss(first, second, joinRule, models)
  const checks = useMemo(() => getJoinChecks(graph, joinRule, models), [graph, joinRule, models])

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
        ) : arrow && selected.length === 0 ? (
          <ArrowDetails arrow={arrow} graph={graph} models={models} />
        ) : chemicalLink && selected.length === 0 ? (
          <ChemicalLinkDetails link={chemicalLink} models={models} />
        ) : selected.length === 0 ? (
          <p className="text-sm text-gray-600">
            Click a box or an arrow to see the models behind it.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            <SelectionActions boxes={selected} />
            {selected.length === 1 ? (
              <BoxDetails key={first.uid} box={first} models={models} />
            ) : nearMiss ? (
              <NearMissDetails
                boxes={[first, second]}
                nearMiss={nearMiss}
                rule={joinRule}
                models={models}
              />
            ) : (
              <section>
                <h3 className="mb-1 text-sm font-bold">{selected.length} selected</h3>
                <ul>
                  {selected.map(box => (
                    <li key={box.uid} className="border-b border-gray-100">
                      <button
                        type="button"
                        className="w-full py-1.5 text-left text-sm break-words hover:bg-gray-100"
                        onClick={() => dispatch(setSelection([box.uid]))}
                      >
                        {getBoxLabel(box)}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
      </div>
    </aside>
  )
}

export default SidePanel
