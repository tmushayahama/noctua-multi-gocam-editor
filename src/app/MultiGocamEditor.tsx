import type React from 'react'
import { useRef } from 'react'
import { useAppDispatch } from './hooks'
import PagePanel from './panels/PagePanel'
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
import UnitTable from '@/features/pathway/components/UnitTable'
import type { GraphCanvas } from '@/features/pathway/graph/graphCanvas'
import { useGraphOptions } from '@/features/pathway/hooks/useGraphOptions'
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
    storageKey,
  } = useJoinedGraph()
  const { view } = useGraphOptions()
  const isTable = view === 'table' && drawnModels.length > 0
  const canvasRef = useRef<GraphCanvas | null>(null)

  useOutsideChanges()

  const lookAt = (uids: string[]) => {
    if (isTable) document.getElementById(`row ${uids[0]}`)?.scrollIntoView({ block: 'center' })
    else canvasRef.current?.showBoxes(uids)
  }
  const showBoxes = (uids: string[]) => {
    dispatch(setSelection(uids))
    lookAt(uids)
  }

  return (
    <div className="relative flex h-full gap-4 p-4" data-testid="multi-gocam-editor">
      <PagePanel side="left" title="Models">
        <ModelsPanel unlinkedModelIds={unlinkedModelIds} />
        {openModels.length > 0 && !isTable && <GraphKey graph={drawnGraph} />}
      </PagePanel>
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <GraphToolbar
          graph={drawnGraph}
          models={drawnModels}
          hasModels={visibleModels.length > 0}
          canvasRef={canvasRef}
          onShow={showBoxes}
        />
        <ChangesBar models={openModels} />
        {isTable ? (
          <UnitTable graph={drawnGraph} models={drawnModels} />
        ) : (
          <PathwayGraph
            graph={drawnGraph}
            models={drawnModels}
            viewKey={viewKey}
            storageKey={storageKey}
            isLoading={isLoading}
            canvasRef={canvasRef}
          />
        )}
      </div>
      <PagePanel side="right" title="Details">
        <SidePanel graph={drawnGraph} models={visibleModels} onShow={showBoxes} onLook={lookAt} />
      </PagePanel>
      <EditDialogs graph={drawnGraph} models={visibleModels} />
      <ModelPicker />
      <ModelPreviewDialog />
    </div>
  )
}

export default MultiGocamEditor
