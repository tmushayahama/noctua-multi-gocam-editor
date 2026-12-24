import type React from 'react'
import type { RefObject } from 'react'
import { useEffect, useMemo, useRef } from 'react'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { useOpenModels } from '@/features/gocam/hooks/useOpenModels'
import type { GraphModel } from '@/features/gocam/models/cam'
import { findArrow, findBoxes } from '@/features/gocam/services/joinServices'
import type { DrawnGraph } from '../graph/camCanvas'
import { CamCanvas } from '../graph/camCanvas'
import type { DrawnModel } from '../graph/modelBoxes'
import { useGraphOptions } from '../hooks/useGraphOptions'
import {
  selectColorBy,
  selectHighlightedModelId,
  selectSelectedUids,
  setSelection,
} from '../slices/viewSlice'

interface PathwayGraphProps {
  graph: DrawnGraph
  /** The models in the graph. */
  models: GraphModel[]
  /** Changes when the graph should be arranged anew. */
  viewKey: string
  isLoading: boolean
  /** Filled in here, for the toolbar and the panels to show boxes with. */
  canvasRef: RefObject<CamCanvas | null>
}

/** The open models, drawn as one graph. */
const PathwayGraph: React.FC<PathwayGraphProps> = ({
  graph,
  models,
  viewKey,
  isLoading,
  canvasRef,
}) => {
  const dispatch = useAppDispatch()
  const { modelIds } = useOpenModels()
  const { layout } = useGraphOptions()
  const selectedUids = useAppSelector(selectSelectedUids)
  const colorBy = useAppSelector(selectColorBy)
  const highlightedModelId = useAppSelector(selectHighlightedModelId)
  const containerRef = useRef<HTMLDivElement>(null)
  const drawnViewKey = useRef('')
  const drawnModels = useMemo(
    () =>
      models.map(({ id, title, state }): DrawnModel => ({
        id,
        title: title || id,
        isInProduction: state === 'production',
        index: modelIds.indexOf(id),
      })),
    [models, modelIds]
  )

  useEffect(() => {
    if (!containerRef.current) return
    const canvas = new CamCanvas(containerRef.current)
    canvas.onSelect = uids => dispatch(setSelection(uids))
    canvasRef.current = canvas
    return () => {
      canvas.destroy()
      canvasRef.current = null
    }
  }, [canvasRef, dispatch])

  // Once, when the last model is in, so the graph doesn't jump with each one.
  useEffect(() => {
    if (isLoading) return
    canvasRef.current?.draw(graph, layout, drawnModels, viewKey === drawnViewKey.current)
    drawnViewKey.current = viewKey
  }, [canvasRef, graph, layout, drawnModels, viewKey, isLoading])

  // After every render: a redraw makes new shapes, and unchanged ones cost nothing.
  useEffect(() => {
    const boxUids = findBoxes(graph, selectedUids).map(({ uid }) => uid)
    const arrowUid = findArrow(graph, selectedUids)?.uid ?? []
    const chemicalUids = graph.chemicalLinks
      .map(({ uid }) => uid)
      .filter(uid => selectedUids.includes(uid))
    canvasRef.current?.setStyle({
      selectedUids: boxUids.concat(arrowUid, chemicalUids),
      colorBy,
      highlightedModelId,
      modelIds,
    })
  })

  // A box that was just added can be anywhere.
  useEffect(() => {
    canvasRef.current?.reveal(selectedUids)
  }, [canvasRef, selectedUids])

  return (
    <div className="relative min-h-0 flex-1 overflow-hidden bg-white">
      <div className="graph-canvas absolute inset-0 select-none" ref={containerRef} />
      {isLoading && (
        <p className="absolute top-3 left-3 rounded border border-gray-300 bg-white px-2 py-1 text-sm">
          Loading models...
        </p>
      )}
    </div>
  )
}

export default PathwayGraph
