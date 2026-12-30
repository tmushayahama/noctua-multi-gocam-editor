import type React from 'react'
import { useRef } from 'react'
import { useAppDispatch } from './hooks'
import EditDialogs from '@/features/editing/components/EditDialogs'
import ChangesBar from '@/features/gocam/components/ChangesBar'
import ModelPicker from '@/features/gocam/components/ModelPicker'
import ModelPreviewDialog from '@/features/gocam/components/ModelPreviewDialog'
import ModelsPanel from '@/features/gocam/components/ModelsPanel'
import { useOutsideChanges } from '@/features/gocam/hooks/useOutsideChanges'
import GraphKey from '@/features/pathway/components/GraphKey'
import GraphToolbar from '@/features/pathway/components/GraphToolbar'
import PathwayGraph from '@/features/pathway/components/PathwayGraph'
import SidePanel from '@/features/pathway/components/SidePanel'
import type { GraphCanvas } from '@/features/pathway/graph/graphCanvas'
import { useJoinedGraph } from '@/features/pathway/hooks/useJoinedGraph'
import { setSelection } from '@/features/pathway/slices/viewSlice'

/** The page. */
const MultiGocamEditor: React.FC = () => {
  const dispatch = useAppDispatch()
  const {
    openModels,
    visibleModels,
    drawnModels,
    unlinkedModelIds,
    isLoading,
    drawnGraph,
    viewKey,
  } = useJoinedGraph()
  const canvasRef = useRef<GraphCanvas | null>(null)

  useOutsideChanges()

  const showBoxes = (uids: string[]) => {
    dispatch(setSelection(uids))
    canvasRef.current?.showBoxes(uids)
  }

  return (
    <div className="relative flex h-full gap-4 p-4" data-testid="multi-gocam-editor">
      <div className="relative z-10 flex w-66 shrink-0 flex-col gap-4 min-[1400px]:w-76">
        <ModelsPanel unlinkedModelIds={unlinkedModelIds} />
        {openModels.length > 0 && <GraphKey graph={drawnGraph} />}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <GraphToolbar
          graph={drawnGraph}
          models={drawnModels}
          hasModels={visibleModels.length > 0}
          canvasRef={canvasRef}
          onShow={showBoxes}
        />
        <ChangesBar models={openModels} />
        <PathwayGraph
          graph={drawnGraph}
          models={drawnModels}
          viewKey={viewKey}
          isLoading={isLoading}
          canvasRef={canvasRef}
        />
      </div>
      <SidePanel graph={drawnGraph} models={visibleModels} onShow={showBoxes} />
      <EditDialogs graph={drawnGraph} models={visibleModels} />
      <ModelPicker />
      <ModelPreviewDialog />
    </div>
  )
}

export default MultiGocamEditor
