import type React from 'react'
import type { RefObject } from 'react'
import { useEffect, useMemo, useRef } from 'react'
import { ActionIcon, Loader } from '@mantine/core'
import { TbMaximize, TbMinus, TbPlus } from 'react-icons/tb'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { useOpenModels } from '@/features/gocam/hooks/useOpenModels'
import type { GraphModel } from '@/features/gocam/models/cam'
import { findArrow, findBoxes } from '@/features/gocam/services/joinServices'
import type { DrawnGraph } from '../graph/camCanvas'
import { CamCanvas } from '../graph/camCanvas'
import { getCrowdImage } from '../graph/blobs'
import { INSIDE_COLOR } from '../graph/colors'
import type { DrawnModel } from '../graph/modelBoxes'
import { useGraphOptions } from '../hooks/useGraphOptions'
import {
  selectColorBy,
  selectHighlightedModelId,
  selectSelectedUids,
  setSelection,
} from '../slices/viewSlice'
import EmptyGraph from './EmptyGraph'

const INSIDE = { backgroundImage: getCrowdImage(INSIDE_COLOR.crowd) }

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
  const frameRef = useRef<HTMLDivElement>(null)
  const zoomRef = useRef<HTMLSpanElement>(null)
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
    if (!containerRef.current || !frameRef.current) return
    const canvas = new CamCanvas(containerRef.current, frameRef.current)
    canvas.onSelect = uids => dispatch(setSelection(uids))
    // Not in the state, because it changes with every turn of the wheel.
    canvas.onZoom = scale => {
      if (zoomRef.current) zoomRef.current.textContent = `${Math.round(scale * 100)}%`
    }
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
    const linkUids = [...graph.chemicalLinks, ...graph.proteinLinks]
      .map(({ uid }) => uid)
      .filter(uid => selectedUids.includes(uid))
    canvasRef.current?.setStyle({
      selectedUids: boxUids.concat(arrowUid, linkUids),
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
    <>
      {/* Behind the panels, over the whole page. What lies on it is in the part that stays free. */}
      <div
        className="graph-canvas absolute inset-0 overflow-hidden select-none"
        style={INSIDE}
        ref={containerRef}
      />
      <div
        className="pointer-events-none relative min-h-0 flex-1 *:pointer-events-auto"
        ref={frameRef}
      >
        {isLoading && (
          <p className="absolute top-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-white px-4 py-2 text-[13px] font-medium shadow-panel">
            <Loader type="dots" size={26} />
            Loading models...
          </p>
        )}
        {modelIds.length === 0 ? (
          <EmptyGraph />
        ) : (
          <>
            <div className="absolute right-0 bottom-0 flex items-center gap-0.5 rounded-full bg-white p-1.5 shadow-panel">
              <ActionIcon aria-label="Zoom out" onClick={() => canvasRef.current?.zoomBy(1 / 1.3)}>
                <TbMinus />
              </ActionIcon>
              <span
                ref={zoomRef}
                className="w-10 text-center text-xs text-ink-soft tabular-nums"
                aria-label="Zoom"
              >
                100%
              </span>
              <ActionIcon aria-label="Zoom in" onClick={() => canvasRef.current?.zoomBy(1.3)}>
                <TbPlus />
              </ActionIcon>
              <ActionIcon
                aria-label="Fit to window"
                title="Fit to window"
                onClick={() => canvasRef.current?.fit()}
              >
                <TbMaximize />
              </ActionIcon>
            </div>
          </>
        )}
      </div>
    </>
  )
}

export default PathwayGraph
