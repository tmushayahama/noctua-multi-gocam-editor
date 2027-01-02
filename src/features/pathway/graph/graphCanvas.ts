import type { Arrangement } from './arrangement'
import type { DrawnGraph, GraphLayout, GraphStyle } from './camCanvas'
import type { DrawnModel } from './modelBoxes'

/** The viewers of the graph. The names are part of shared links. The table is no drawing. */
export type GraphView = 'cards' | 'boxes' | 'network' | 'cell' | 'table'

/** What the view opens on: as much as can be read, depending on the size of the graph, or everything. */
export type Opening = 'auto' | 'whole'

export interface DrawOptions {
  view: GraphView
  layout: GraphLayout
  models: DrawnModel[]
  /** Boxes with every term, instead of only the enabler and function. */
  showsTerms: boolean
  /** The network is a map, so it always opens on everything. */
  opening: Opening
  /** For a change in the models: what is still there stays where it is. */
  isUpdate?: boolean
  /** How it all lay the last time, if the curator moved something. */
  arrangement?: Arrangement | null
}

/** A place in the window, such as where the pointer is. */
export type WindowPoint = Pick<MouseEvent, 'clientX' | 'clientY'>

/** What every viewer can do, so the rest of the page doesn't know which one it has. */
export interface GraphCanvas {
  /** Called with what is selected: boxes, by their first unit, or an arrow or link. */
  onSelect: (uids: string[]) => void
  /** Called when a model itself is clicked. */
  onShowModel: (modelId: string) => void
  /** Called with the zoom, where 1 is life-size. */
  onZoom: (scale: number) => void
  /** Called after something was moved, with how everything lay before that. */
  onMove: (before: Arrangement) => void

  draw(graph: DrawnGraph, options: DrawOptions): void
  setStyle(style: GraphStyle): void
  getArrangement(): Arrangement
  /** Put back what is in it. The rest stays where it is. */
  setArrangement(arrangement: Arrangement): void
  /** Zoom in or out around this place in the window, or else the middle of the view. */
  zoomBy(factor: number, at?: WindowPoint): void
  fit(): void
  /** Bring boxes into view, as large as fits but no larger than needed to read all they say. */
  showBoxes(uids: string[]): void
  /** Move these boxes into view if none of them is, without zooming. */
  reveal(uids: string[]): void
  toPng(): Promise<Blob>
  /** Not every viewer can. */
  toSvg?(): Promise<Blob>
  destroy(): void
}
