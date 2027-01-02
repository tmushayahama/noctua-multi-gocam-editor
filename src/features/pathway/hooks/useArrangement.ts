import { useEffect, useState } from 'react'
import type { Arrangement } from '../graph/arrangement'
import { keepArrangement, readArrangement } from '../graph/arrangementStorage'
import type { GraphCanvas } from '../graph/graphCanvas'

/** How many moves can be taken back. */
const MAX_STEPS = 50

interface Step {
  before: Arrangement
  /** Whether that was how the curator had arranged it, and not the app. */
  wasArranged: boolean
}

interface ArrangementState {
  viewKey: string
  /** What to draw with. What is moved after that is only on the canvas. */
  opened: Arrangement | null
  isArranged: boolean
  steps: Step[]
  /** How often it was arranged again. */
  resets: number
}

const open = (viewKey: string, storageKey: string): ArrangementState => {
  const opened = viewKey === '' ? null : readArrangement(storageKey)
  return { viewKey, opened, isArranged: opened !== null, steps: [], resets: 0 }
}

/**
 * Keeps in the browser how the curator arranged the graph, and takes back what they moved. `viewKey` is empty while
 * there is nothing to show.
 */
export const useArrangement = (canvas: GraphCanvas | null, viewKey: string, storageKey: string) => {
  const [state, setState] = useState(() => open(viewKey, storageKey))
  if (state.viewKey !== viewKey) setState(open(viewKey, storageKey))

  useEffect(() => {
    if (!canvas) return
    canvas.onMove = before => {
      keepArrangement(storageKey, canvas.getArrangement())
      setState(({ steps, isArranged, ...rest }) => ({
        ...rest,
        isArranged: true,
        steps: [...steps, { before, wasArranged: isArranged }].slice(-MAX_STEPS),
      }))
    }
  }, [canvas, storageKey])

  return {
    opened: state.opened,
    resets: state.resets,
    isArranged: state.isArranged,
    canUndo: state.steps.length > 0,
    undo: () => {
      const step = state.steps.at(-1)
      if (!step || !canvas) return
      canvas.setArrangement(step.before)
      keepArrangement(storageKey, step.wasArranged ? canvas.getArrangement() : null)
      setState({ ...state, isArranged: step.wasArranged, steps: state.steps.slice(0, -1) })
    },
    /** As the app does it, without what was moved. */
    arrangeAgain: () => {
      if (!canvas) return
      const step = { before: canvas.getArrangement(), wasArranged: state.isArranged }
      keepArrangement(storageKey, null)
      setState({
        ...state,
        opened: null,
        isArranged: false,
        steps: [...state.steps, step].slice(-MAX_STEPS),
        resets: state.resets + 1,
      })
    },
  }
}
