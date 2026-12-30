import type React from 'react'
import type { RefObject } from 'react'
import { SegmentedControl } from '@mantine/core'
import { TbCell, TbHierarchy2, TbStack2 } from 'react-icons/tb'
import { AddMenu } from '@/features/editing/components/EditActions'
import type { GraphModel } from '@/features/gocam/models/cam'
import type { DrawnGraph, GraphLayout } from '../graph/camCanvas'
import type { GraphCanvas } from '../graph/graphCanvas'
import { useGraphOptions } from '../hooks/useGraphOptions'
import ExportMenu from './ExportMenu'
import GraphSearch from './GraphSearch'
import JoinOptionsMenu from './JoinOptionsMenu'
import ViewMenu from './ViewMenu'

const LAYOUTS = [
  { value: 'models', label: 'Models', Icon: TbStack2 },
  { value: 'cells', label: 'Cell types', Icon: TbCell },
  { value: 'flow', label: 'Flow', Icon: TbHierarchy2 },
]
/** What the circles of the network are. Cell types make no difference there. */
const NETWORK_LAYOUTS = [
  { value: 'models', label: 'Models', Icon: TbStack2 },
  { value: 'flow', label: 'Units', Icon: TbHierarchy2 },
]

interface GraphToolbarProps {
  graph: DrawnGraph
  /** The models in the graph. */
  models: GraphModel[]
  hasModels: boolean
  canvasRef: RefObject<GraphCanvas | null>
  onShow: (uids: string[]) => void
}

const GraphToolbar: React.FC<GraphToolbarProps> = ({
  graph,
  models,
  hasModels,
  canvasRef,
  onShow,
}) => {
  const { view, layout, setLayout } = useGraphOptions()
  const isNetwork = view === 'network'

  return (
    <div className="relative z-10 flex shrink-0 flex-wrap items-center gap-2 rounded-[26px] bg-white p-2.5 shadow-panel">
      <GraphSearch graph={graph} onShow={onShow} />
      <ViewMenu />
      {view !== 'table' && (
        <SegmentedControl
          size="xs"
          aria-label="Layout"
          value={isNetwork && layout === 'cells' ? 'flow' : layout}
          onChange={value => setLayout(value as GraphLayout)}
          data={(isNetwork ? NETWORK_LAYOUTS : LAYOUTS).map(({ value, label, Icon }) => ({
            value,
            label: (
              <span className="flex items-center gap-1.5">
                <Icon size={15} aria-hidden="true" />
                <span>{label}</span>
              </span>
            ),
          }))}
        />
      )}
      <JoinOptionsMenu />
      <div className="ml-auto flex gap-2">
        <AddMenu isDisabled={!hasModels} />
        <ExportMenu graph={graph} models={models} canvasRef={canvasRef} />
      </div>
    </div>
  )
}

export default GraphToolbar
