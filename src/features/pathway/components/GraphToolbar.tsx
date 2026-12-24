import type React from 'react'
import type { RefObject } from 'react'
import { useState } from 'react'
import { Button, SegmentedControl, Switch } from '@mantine/core'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { showToast } from '@/@noctua.core/components/toast/toastSlice'
import { AddMenu } from '@/features/editing/components/EditActions'
import type { JoinedGraph } from '@/features/gocam/services/joinServices'
import type { CamCanvas, ColorBy, GraphLayout } from '../graph/camCanvas'
import { useGraphOptions } from '../hooks/useGraphOptions'
import { selectColorBy, selectSharedOnly, setColorBy, setSharedOnly } from '../slices/viewSlice'
import GraphSearch from './GraphSearch'
import JoinOptionsMenu from './JoinOptionsMenu'

interface GraphToolbarProps {
  graph: JoinedGraph
  hasModels: boolean
  canvasRef: RefObject<CamCanvas | null>
  onShow: (uids: string[]) => void
}

const GraphToolbar: React.FC<GraphToolbarProps> = ({ graph, hasModels, canvasRef, onShow }) => {
  const dispatch = useAppDispatch()
  const { layout, setLayout } = useGraphOptions()
  const colorBy = useAppSelector(selectColorBy)
  const sharedOnly = useAppSelector(selectSharedOnly)
  const [isExporting, setIsExporting] = useState(false)
  const isEmpty = graph.activities.length === 0

  const exportPng = async () => {
    if (!canvasRef.current) return
    setIsExporting(true)
    try {
      const url = URL.createObjectURL(await canvasRef.current.toPng())
      const link = document.createElement('a')
      link.href = url
      link.download = 'gocam-models.png'
      link.click()
      URL.revokeObjectURL(url)
    } catch {
      dispatch(showToast({ message: "Couldn't export the picture.", severity: 'error' }))
    }
    setIsExporting(false)
  }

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
      <Switch
        size="xs"
        label="Shared only"
        checked={sharedOnly}
        onChange={event => dispatch(setSharedOnly(event.currentTarget.checked))}
      />
      <div className="ml-auto flex gap-2">
        <Button
          size="xs"
          variant="default"
          disabled={isEmpty}
          onClick={() => canvasRef.current?.fit()}
        >
          Fit to window
        </Button>
        <Button
          size="xs"
          variant="default"
          disabled={isEmpty}
          loading={isExporting}
          onClick={exportPng}
        >
          Export PNG
        </Button>
      </div>
    </div>
  )
}

export default GraphToolbar
