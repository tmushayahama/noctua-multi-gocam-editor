import type { JoinedActivity } from '@/features/gocam/services/joinServices'

/** Where something lies in the drawing: its upper left corner, or in the network its middle. */
export interface Place {
  x: number
  y: number
  /** Not in the network. */
  width?: number
  height?: number
  /** The cell or model box it moves with. */
  parentId?: string
  /** It was dragged out of the box of its model. */
  isOutside?: boolean
}

/** Where everything lies, by its ID. */
export type Arrangement = Record<string, Place>

/** The places of these. A box is named after one of its units, and which one depends on the order of the models. */
export const findPlaces = (arrangement: Arrangement, ids: string[], boxes: JoinedActivity[]) => {
  const unitUids = new Map(
    boxes.map(({ uid, activities }) => [uid, activities.map(({ uid }) => uid)])
  )
  return new Map(
    ids.flatMap((id): [string, Place][] => {
      const name = [id, ...(unitUids.get(id) ?? [])].find(name => name in arrangement)
      return name === undefined ? [] : [[id, arrangement[name]]]
    })
  )
}
