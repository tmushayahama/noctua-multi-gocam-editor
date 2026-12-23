import type React from 'react'
import { useRef } from 'react'
import { useAppDispatch } from './hooks'
import ModelsPanel from '@/features/gocam/components/ModelsPanel'
import GraphToolbar from '@/features/pathway/components/GraphToolbar'
import PathwayGraph from '@/features/pathway/components/PathwayGraph'
import SidePanel from '@/features/pathway/components/SidePanel'
import type { CamCanvas } from '@/features/pathway/graph/camCanvas'
import { useJoinedGraph } from '@/features/pathway/hooks/useJoinedGraph'
import { selectBoxes } from '@/features/pathway/slices/viewSlice'

/** The page. */
const MultiGocamEditor: React.FC = () => {
  const dispatch = useAppDispatch()
  const { models, isLoading, drawnGraph } = useJoinedGraph()
  const canvasRef = useRef<CamCanvas | null>(null)

  const showBoxes = (uids: string[]) => {
    dispatch(selectBoxes({ uids }))
    canvasRef.current?.showBoxes(uids)
  }

  return (
    <div className="flex h-full" data-testid="multi-gocam-editor">
      <ModelsPanel />
      <div className="flex min-w-0 flex-1 flex-col">
        <GraphToolbar graph={drawnGraph} canvasRef={canvasRef} onShow={showBoxes} />
        <PathwayGraph graph={drawnGraph} isLoading={isLoading} canvasRef={canvasRef} />
      </div>
      <SidePanel graph={drawnGraph} models={models} onShow={showBoxes} />
    </div>
  )
}

export default MultiGocamEditor
