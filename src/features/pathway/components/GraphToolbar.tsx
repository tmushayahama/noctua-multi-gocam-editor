import type React from 'react'
import type { RefObject } from 'react'
import { Button, SegmentedControl } from '@mantine/core'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { AddMenu } from '@/features/editing/components/EditActions'
import type { GraphModel } from '@/features/gocam/models/cam'
import type { CamCanvas, ColorBy, DrawnGraph, GraphLayout } from '../graph/camCanvas'
import { useGraphOptions } from '../hooks/useGraphOptions'
import { selectColorBy, setColorBy } from '../slices/viewSlice'
import ExportMenu from './ExportMenu'
import GraphSearch from './GraphSearch'
import JoinOptionsMenu from './JoinOptionsMenu'
import ShowMenu from './ShowMenu'

interface GraphToolbarProps {
  graph: DrawnGraph
  /** The models in the graph. */
  models: GraphModel[]
  hasModels: boolean
  canvasRef: RefObject<CamCanvas | null>
  onShow: (uids: string[]) => void
}

const GraphToolbar: React.FC<GraphToolbarProps> = ({
  graph,
  models,
  hasModels,
  canvasRef,
  onShow,
}) => {
  const dispatch = useAppDispatch()
  const { layout, setLayout } = useGraphOptions()
  const colorBy = useAppSelector(selectColorBy)
  const isEmpty = graph.activities.length === 0

  return (
    <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-gray-300 bg-white px-3 py-2">
      <AddMenu isDisabled={!hasModels} />
      <GraphSearch graph={graph} onShow={onShow} />
      <JoinOptionsMenu />
      <SegmentedControl
        size="xs"
        aria-label="Layout"
        value={layout}
        onChange={value => setLayout(value as GraphLayout)}
        data={[
          { value: 'flow', label: 'Flow' },
          { value: 'cells', label: 'Cell types' },
          { value: 'models', label: 'Models' },
        ]}
      />
      <div className="flex items-center gap-1 text-xs">
        Color
        <SegmentedControl
          size="xs"
          aria-label="Color"
          value={colorBy}
          onChange={value => dispatch(setColorBy(value as ColorBy))}
          data={[
            { value: 'default', label: 'Default' },
            { value: 'shared', label: 'Shared' },
            { value: 'model', label: 'Model' },
          ]}
        />
      </div>
      <ShowMenu />
      <div className="ml-auto flex gap-2">
        <Button
          size="xs"
          variant="default"
          disabled={isEmpty}
          onClick={() => canvasRef.current?.fit()}
        >
          Fit to window
        </Button>
        <ExportMenu graph={graph} models={models} canvasRef={canvasRef} />
      </div>
    </div>
  )
}

export default GraphToolbar
