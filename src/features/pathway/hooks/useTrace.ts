import { useMemo } from 'react'
import { useAppSelector } from '@/app/hooks'
import { getModelIds } from '@/features/gocam/services/copies'
import type { JoinedActivity } from '@/features/gocam/services/joinServices'
import { findBoxes } from '@/features/gocam/services/joinServices'
import type { Reached, TraceStep } from '@/features/gocam/services/traceServices'
import {
  getPath,
  getReached,
  getSteps,
  getStepsAmong,
} from '@/features/gocam/services/traceServices'
import type { DrawnGraph, Focus } from '../graph/camCanvas'
import { selectSelectedUids, selectTrace } from '../slices/viewSlice'

const getFocus = ({ activities }: DrawnGraph, boxUids: string[], steps: TraceStep[]): Focus => ({
  uids: new Set([...boxUids, ...steps.map(({ uid }) => uid)]),
  modelIds: getModelIds(
    activities.filter(({ uid }) => boxUids.includes(uid)).flatMap(box => box.activities)
  ),
})

interface Trace {
  /** Of one selected box: what leads to it, and what it leads to. */
  upstream: Reached[]
  downstream: Reached[]
  /** Of two selected boxes: the way between them, from the first to the second if there is one. */
  path: { from: JoinedActivity; to: JoinedActivity; steps: TraceStep[] } | null
  /** What to fade the rest for. Null when the curator doesn't follow anything. */
  focus: Focus | null
}

const NOTHING: Trace = { upstream: [], downstream: [], path: null, focus: null }

/** Follows the flow from what is selected, through relations and links, across models. */
export const useTrace = (graph: DrawnGraph): Trace => {
  const selectedUids = useAppSelector(selectSelectedUids)
  const trace = useAppSelector(selectTrace)
  const steps = useMemo(() => getSteps(graph), [graph])

  return useMemo(() => {
    const boxes = [...new Set(selectedUids.flatMap(uid => findBoxes(graph, [uid])))]
    const [first, second] = boxes
    if (boxes.length === 1) {
      const upstream = getReached(steps, first.uid, 'upstream')
      const downstream = getReached(steps, first.uid, 'downstream')
      const isOn = trace === 'upstream' || trace === 'downstream'
      const reached = trace === 'upstream' ? upstream : downstream
      const boxUids = [first.uid, ...reached.map(({ boxUid }) => boxUid)]
      const focus = isOn ? getFocus(graph, boxUids, getStepsAmong(steps, boxUids)) : null
      return { ...NOTHING, upstream, downstream, focus }
    }
    if (boxes.length !== 2) return NOTHING
    const [path] = [
      [first, second],
      [second, first],
    ].flatMap(([from, to]) => {
      const way = getPath(steps, from.uid, to.uid)
      return way ? { from, to, steps: way } : []
    })
    if (!path) return NOTHING
    const boxUids = [path.from.uid, ...path.steps.map(({ to }) => to)]
    const focus = trace === 'path' ? getFocus(graph, boxUids, path.steps) : null
    return { ...NOTHING, path, focus }
  }, [graph, steps, selectedUids, trace])
}
