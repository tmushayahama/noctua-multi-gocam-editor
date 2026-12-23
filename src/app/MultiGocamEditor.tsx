import type React from 'react'
import { useRef } from 'react'
import { useAppDispatch } from './hooks'
import EditDialogs from '@/features/editing/components/EditDialogs'
import ChangesBar from '@/features/gocam/components/ChangesBar'
import ModelsPanel from '@/features/gocam/components/ModelsPanel'
import { useOutsideChanges } from '@/features/gocam/hooks/useOutsideChanges'
import GraphToolbar from '@/features/pathway/components/GraphToolbar'
import PathwayGraph from '@/features/pathway/components/PathwayGraph'
import SidePanel from '@/features/pathway/components/SidePanel'
import type { CamCanvas } from '@/features/pathway/graph/camCanvas'
import { useJoinedGraph } from '@/features/pathway/hooks/useJoinedGraph'
import { setSelection } from '@/features/pathway/slices/viewSlice'

/** The page. */
const MultiGocamEditor: React.FC = () => {
  const dispatch = useAppDispatch()
  const { models, isLoading, drawnGraph, viewKey } = useJoinedGraph()
  const canvasRef = useRef<CamCanvas | null>(null)

  useOutsideChanges()

  const showBoxes = (uids: string[]) => {
    dispatch(setSelection(uids))
    canvasRef.current?.showBoxes(uids)
  }

  return (
    <div className="flex h-full" data-testid="multi-gocam-editor">
      <ModelsPanel />
      <div className="flex min-w-0 flex-1 flex-col">
        <GraphToolbar
          graph={drawnGraph}
          hasModels={models.length > 0}
          canvasRef={canvasRef}
          onShow={showBoxes}
        />
        <ChangesBar models={models} />
        <PathwayGraph
          graph={drawnGraph}
          viewKey={viewKey}
          isLoading={isLoading}
          canvasRef={canvasRef}
        />
      </div>
      <SidePanel graph={drawnGraph} models={models} onShow={showBoxes} />
      <EditDialogs graph={drawnGraph} models={models} />
    </div>
  )
}

export default MultiGocamEditor
