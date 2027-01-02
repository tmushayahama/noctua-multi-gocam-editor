/** In milliseconds. Passing over something shows nothing, and going from one thing to the next doesn't flicker. */
const REST_TIME = 250
const LEAVE_TIME = 120

/** Shows what the pointer rests on, and null when it has left. */
export class Hover<Thing> {
  private target: Thing | null = null
  private shown: Thing | null = null
  private timer = 0

  constructor(private onChange: (thing: Thing | null) => void) {}

  moveTo(thing: Thing | null) {
    if (thing === this.target) return
    this.target = thing
    clearTimeout(this.timer)
    this.timer = window.setTimeout(() => this.show(thing), thing ? REST_TIME : LEAVE_TIME)
  }

  /** At once, such as when the graph moves under the pointer. */
  stop() {
    clearTimeout(this.timer)
    this.target = null
    this.show(null)
  }

  private show(thing: Thing | null) {
    if (thing === this.shown) return
    this.shown = thing
    this.onChange(thing)
  }
}
