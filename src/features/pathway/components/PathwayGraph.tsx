import type React from 'react'
import type { RefObject } from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ActionIcon, Button, CloseButton, Loader } from '@mantine/core'
import { useHotkeys } from '@mantine/hooks'
import { TbArrowBackUp, TbMaximize, TbMinus, TbPlus, TbWand } from 'react-icons/tb'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { showToast } from '@/@noctua.core/components/toast/toastSlice'
import { useOpenModels } from '@/features/gocam/hooks/useOpenModels'
import type { GraphModel } from '@/features/gocam/models/cam'
import { findArrow, findBoxes } from '@/features/gocam/services/joinServices'
import { previewModel } from '@/features/gocam/slices/modelDialogsSlice'
import type { DrawnGraph } from '../graph/camCanvas'
import { CamCanvas } from '../graph/camCanvas'
import { getCrowdImage } from '../graph/blobs'
import { INSIDE_COLOR, PLAIN_CANVAS_COLOR } from '../graph/colors'
import type { GraphCanvas } from '../graph/graphCanvas'
import type { DrawnModel } from '../graph/modelBoxes'
import { getWheelFactor } from '../graph/wheelZoom'
import { useArrangement } from '../hooks/useArrangement'
import { useGraphOptions } from '../hooks/useGraphOptions'
import { useOpening } from '../hooks/useOpening'
import { useTrace } from '../hooks/useTrace'
import {
  selectColorBy,
  selectHighlightedModelId,
  selectSelectedUids,
  selectShowsTerms,
  setSelection,
} from '../slices/viewSlice'
import EmptyGraph from './EmptyGraph'

const INSIDE = {
  backgroundColor: INSIDE_COLOR.base,
  backgroundImage: getCrowdImage(INSIDE_COLOR.crowd),
}
/** With more models than this, a box for each is hard to read. */
const MANY_MODELS = 12

const PLAIN = { backgroundColor: PLAIN_CANVAS_COLOR }

/** The network comes with a library of its own, so it is only loaded when it is chosen. */
const loadCanvas = async (isNetwork: boolean) =>
  isNetwork ? (await import('../graph/networkCanvas')).NetworkCanvas : CamCanvas

interface PathwayGraphProps {
  graph: DrawnGraph
  /** The models in the graph. */
  models: GraphModel[]
  /** Changes when the graph should be arranged anew. */
  viewKey: string
  /** What the browser keeps the arrangement of this graph under. */
  storageKey: string
  isLoading: boolean
  /** Filled in here, for the toolbar and the panels to show boxes with. */
  canvasRef: RefObject<GraphCanvas | null>
}

/** The open models, drawn as one graph. */
const PathwayGraph: React.FC<PathwayGraphProps> = ({
  graph,
  models,
  viewKey,
  storageKey,
  isLoading,
  canvasRef,
}) => {
  const dispatch = useAppDispatch()
  const { modelIds } = useOpenModels()
  const { view, layout, setView } = useGraphOptions()
  const isNetwork = view === 'network'
  const selectedUids = useAppSelector(selectSelectedUids)
  const colorBy = useAppSelector(selectColorBy)
  const highlightedModelId = useAppSelector(selectHighlightedModelId)
  const { focus } = useTrace(graph)
  const showsTerms = useAppSelector(selectShowsTerms)
  const { opening } = useOpening()
  const [canvas, setCanvas] = useState<GraphCanvas | null>(null)
  const [hidesHint, setHidesHint] = useState(false)
  const { opened, resets, isArranged, canUndo, undo, arrangeAgain } = useArrangement(
    canvas,
    isLoading ? '' : viewKey,
    storageKey
  )
  useHotkeys([['mod+Z', undo]])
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
    let isLeft = false
    let canvas: GraphCanvas | null = null
    loadCanvas(isNetwork).then(
      Canvas => {
        if (isLeft || !containerRef.current || !frameRef.current) return
        canvas = new Canvas(containerRef.current, frameRef.current)
        canvas.onSelect = uids => dispatch(setSelection(uids))
        canvas.onShowModel = modelId => dispatch(previewModel(modelId))
        // Not in the state, because it changes with every turn of the wheel.
        canvas.onZoom = scale => {
          if (zoomRef.current) zoomRef.current.textContent = `${Math.round(scale * 100)}%`
        }
        canvasRef.current = canvas
        drawnViewKey.current = ''
        setCanvas(canvas)
      },
      () => dispatch(showToast({ message: "Couldn't load the network.", severity: 'error' }))
    )
    return () => {
      isLeft = true
      canvas?.destroy()
      canvasRef.current = null
      setCanvas(null)
    }
  }, [canvasRef, dispatch, isNetwork])

  // The same for every viewer. React can't keep the page from scrolling, and Cytoscape has a wheel of its own.
  useEffect(() => {
    const container = containerRef.current
    if (!container || !canvas) return
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      event.stopPropagation()
      const isDragging = event.buttons > 0
      if (!isDragging) canvas.zoomBy(getWheelFactor(event), event)
    }
    const options = { capture: true, passive: false }
    container.addEventListener('wheel', onWheel, options)
    return () => container.removeEventListener('wheel', onWheel, options)
  }, [canvas])

  // With another viewer, the old canvas is destroyed before the effects below run, but still in the
  // state. The ref is already empty then.

  // Once, when the last model is in, so the graph doesn't jump with each one.
  useEffect(() => {
    if (isLoading || !canvas || canvas !== canvasRef.current) return
    const arrangedKey = `${resets} ${viewKey}`
    canvas.draw(graph, {
      view,
      layout,
      models: drawnModels,
      showsTerms,
      opening,
      isUpdate: arrangedKey === drawnViewKey.current,
      arrangement: opened,
    })
    drawnViewKey.current = arrangedKey
  }, [
    canvas,
    canvasRef,
    graph,
    view,
    layout,
    drawnModels,
    showsTerms,
    opening,
    viewKey,
    isLoading,
    opened,
    resets,
  ])

  // After every render: a redraw makes new shapes, and unchanged ones cost nothing.
  useEffect(() => {
    if (!canvas || canvas !== canvasRef.current) return
    const boxUids = findBoxes(graph, selectedUids).map(({ uid }) => uid)
    const arrowUid = findArrow(graph, selectedUids)?.uid ?? []
    const linkUids = [...graph.chemicalLinks, ...graph.proteinLinks]
      .map(({ uid }) => uid)
      .filter(uid => selectedUids.includes(uid))
    canvas.setStyle({
      selectedUids: boxUids.concat(arrowUid, linkUids),
      colorBy,
      highlightedModelId,
      modelIds,
      focus,
    })
  })

  // A box that was just added can be anywhere.
  useEffect(() => {
    if (canvas === canvasRef.current) canvas?.reveal(selectedUids)
  }, [canvas, canvasRef, selectedUids])

  return (
    <>
      {/* Behind the panels, over the whole page. What lies on it is in the part that stays free. */}
      <div
        className="graph-canvas absolute inset-0 cursor-grab overflow-hidden select-none active:cursor-grabbing"
        style={view === 'cell' ? INSIDE : PLAIN}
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
        {!isLoading &&
          !hidesHint &&
          !isNetwork &&
          layout === 'models' &&
          models.length > MANY_MODELS && (
            <p className="absolute bottom-0 left-0 flex items-center gap-2 rounded-full bg-white py-1.5 pr-2 pl-4 text-[13px] shadow-panel">
              {models.length} models are easier to read as a network.
              <Button size="compact-xs" variant="light" onClick={() => setView('network')}>
                Show it
              </Button>
              <CloseButton size="sm" aria-label="Close" onClick={() => setHidesHint(true)} />
            </p>
          )}
        {modelIds.length === 0 ? (
          <EmptyGraph />
        ) : (
          <>
            <div className="absolute right-0 bottom-0 flex items-center gap-0.5 rounded-full bg-white p-1.5 shadow-panel">
              <ActionIcon
                aria-label="Undo move"
                title="Undo move (Ctrl+Z)"
                disabled={!canUndo}
                onClick={undo}
              >
                <TbArrowBackUp />
              </ActionIcon>
              <ActionIcon
                aria-label="Arrange again"
                title="Arrange again, without what you moved"
                disabled={!isArranged}
                onClick={arrangeAgain}
              >
                <TbWand />
              </ActionIcon>
              <span className="mx-1 h-5 w-px bg-line" />
              <ActionIcon aria-label="Zoom out" onClick={() => canvas?.zoomBy(1 / 1.3)}>
                <TbMinus />
              </ActionIcon>
              <span
                ref={zoomRef}
                className="w-10 text-center text-xs text-ink-soft tabular-nums"
                aria-label="Zoom"
              >
                100%
              </span>
              <ActionIcon aria-label="Zoom in" onClick={() => canvas?.zoomBy(1.3)}>
                <TbPlus />
              </ActionIcon>
              <ActionIcon
                aria-label="Fit to window"
                title="Fit to window"
                onClick={() => canvas?.fit()}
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
