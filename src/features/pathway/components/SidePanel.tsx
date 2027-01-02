import type React from 'react'
import { useMemo } from 'react'
import { Tabs } from '@mantine/core'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import HidePanelButton from '@/app/panels/HidePanelButton'
import { SelectionActions } from '@/features/editing/components/EditActions'
import { UnitName } from '@/features/gocam/components/ModelColors'
import type { GraphModel } from '@/features/gocam/models/cam'
import { ActivityType } from '@/features/gocam/models/cam'
import { getModelIds } from '@/features/gocam/services/copies'
import { getJoinChecks } from '@/features/gocam/services/joinChecks'
import { findArrow, findBoxes, getBoxLabel } from '@/features/gocam/services/joinServices'
import { getNearMiss } from '@/features/gocam/services/nearMisses'
import type { DrawnGraph } from '../graph/camCanvas'
import { useGraphOptions } from '../hooks/useGraphOptions'
import type { SidePanelTab } from '../slices/viewSlice'
import { selectSelectedUids, selectTab, setSelection, setTab } from '../slices/viewSlice'
import ArrowDetails from './ArrowDetails'
import BoxDetails from './BoxDetails'
import { Molecule, Protein } from './CellShapes'
import ChecksPanel from './ChecksPanel'
import ChemicalLinkDetails from './ChemicalLinkDetails'
import ChemicalNearMissDetails from './ChemicalNearMissDetails'
import { WaySection } from './FlowSection'
import NearMissDetails from './NearMissDetails'
import Overview from './Overview'
import ProteinLinkDetails from './ProteinLinkDetails'

interface SidePanelProps {
  graph: DrawnGraph
  models: GraphModel[]
  onShow: (uids: string[]) => void
  /** Bring boxes into view without selecting them. */
  onLook: (uids: string[]) => void
}

const SidePanel: React.FC<SidePanelProps> = ({ graph, models, onShow, onLook }) => {
  const dispatch = useAppDispatch()
  const { joinRule } = useGraphOptions()
  const tab = useAppSelector(selectTab)
  const selectedUids = useAppSelector(selectSelectedUids)
  // In the order they were selected, which is the direction of a new relation.
  const selected = [...new Set(selectedUids.flatMap(uid => findBoxes(graph, [uid])))]
  const arrow = findArrow(graph, selectedUids)
  const chemicalLink = graph.chemicalLinks.find(({ uid }) => selectedUids.includes(uid))
  const proteinLink = graph.proteinLinks.find(({ uid }) => selectedUids.includes(uid))
  const [first, second] = selected
  const nearMiss = selected.length === 2 && getNearMiss(first, second, joinRule, models)
  const chemicalNearMiss =
    selected.length === 2 &&
    first.type === ActivityType.MOLECULE &&
    graph.nearMisses.find(({ boxUids }) => selected.every(({ uid }) => boxUids.includes(uid)))
  const checks = useMemo(() => getJoinChecks(graph, joinRule, models), [graph, joinRule, models])

  return (
    <aside className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[26px] bg-white shadow-panel">
      <HidePanelButton className="absolute top-2.5 right-3 z-10" />
      <Tabs
        className="shrink-0"
        value={tab}
        onChange={value => dispatch(setTab(value as SidePanelTab))}
      >
        <Tabs.List grow className="pr-12">
          <Tabs.Tab value="details">Details</Tabs.Tab>
          <Tabs.Tab value="checks">Checks ({checks.length})</Tabs.Tab>
        </Tabs.List>
      </Tabs>
      <div className="min-h-0 flex-1 overflow-y-auto p-5">
        {tab === 'checks' ? (
          <ChecksPanel checks={checks} onShow={onShow} />
        ) : arrow && selected.length === 0 ? (
          <ArrowDetails arrow={arrow} graph={graph} models={models} />
        ) : chemicalLink && selected.length === 0 ? (
          <ChemicalLinkDetails link={chemicalLink} models={models} />
        ) : proteinLink && selected.length === 0 ? (
          <ProteinLinkDetails link={proteinLink} models={models} />
        ) : selected.length === 0 ? (
          <Overview graph={graph} models={models} onShow={onShow} />
        ) : (
          <div className="flex flex-col gap-4">
            {selected.length === 1 ? (
              <BoxDetails
                key={first.uid}
                box={first}
                graph={graph}
                models={models}
                onLook={onLook}
              />
            ) : nearMiss ? (
              <NearMissDetails
                boxes={[first, second]}
                nearMiss={nearMiss}
                rule={joinRule}
                models={models}
              />
            ) : chemicalNearMiss ? (
              <ChemicalNearMissDetails
                boxes={selected}
                nearMiss={chemicalNearMiss}
                models={models}
              />
            ) : (
              <>
                <h3 className="font-display text-2xl leading-tight font-bold">
                  {selected.length} selected
                </h3>
                <SelectionActions boxes={selected} />
                <ul className="-mx-2">
                  {selected.map(box => (
                    <li key={box.uid}>
                      <button
                        type="button"
                        className="flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left text-sm font-medium hover:bg-canvas"
                        onClick={() => dispatch(setSelection([box.uid]))}
                      >
                        {box.type === ActivityType.MOLECULE ? (
                          <Molecule />
                        ) : (
                          <Protein
                            label={getBoxLabel(box)}
                            isShared={getModelIds(box.activities).length > 1}
                          />
                        )}
                        <span className="min-w-0 break-words">
                          <UnitName label={getBoxLabel(box)} />
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {selected.length === 2 && (
              <WaySection selected={selected} graph={graph} onLook={onLook} />
            )}
          </div>
        )}
      </div>
    </aside>
  )
}

export default SidePanel
