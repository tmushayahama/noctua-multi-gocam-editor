import type { DrawnGraph, GraphLayout, GraphStyle } from './camCanvas'
import type { DrawnModel } from './modelBoxes'

/** The viewers of the graph. The names are part of shared links. The table is no drawing. */
export type GraphView = 'boxes' | 'network' | 'cell' | 'table'

export interface DrawOptions {
  view: GraphView
  layout: GraphLayout
  models: DrawnModel[]
  /** Boxes with every term, instead of only the enabler and function. */
  showsTerms: boolean
  /** For a change in the models: what is still there stays where it is. */
  isUpdate?: boolean
}

/** What every viewer can do, so the rest of the page doesn't know which one it has. */
export interface GraphCanvas {
  /** Called with what is selected: boxes, by their first unit, or an arrow or link. */
  onSelect: (uids: string[]) => void
  /** Called when a model itself is clicked. */
  onShowModel: (modelId: string) => void
  /** Called with the zoom, where 1 is life-size. */
  onZoom: (scale: number) => void
  /** Called when it starts and stops working out where everything goes. */
  onArrange?: (isArranging: boolean) => void

  draw(graph: DrawnGraph, options: DrawOptions): void
  setStyle(style: GraphStyle): void
  /** Zoom in or out around the middle of the view. */
  zoomBy(factor: number): void
  fit(): void
  /** Bring boxes into view, as large as fits but not larger than life. */
  showBoxes(uids: string[]): void
  /** Move these boxes into view if none of them is, without zooming. */
  reveal(uids: string[]): void
  toPng(): Promise<Blob>
  /** Not every viewer can. */
  toSvg?(): Promise<Blob>
  destroy(): void
}
