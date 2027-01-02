import { dia } from '@joint/core'
import { INK_COLOR } from './colors'

/** How wide the edge around the letters is, compared to their size. */
const EDGE = 0.4

/**
 * The title of a cell or model box, above the lines and below the units. A box itself is below the lines, and its own
 * title is invisible, but still there to be clicked and dragged.
 */
export class BoxTitle extends dia.HighlighterView {
  static show(box: dia.Element, paper: dia.Paper, isShownFar: boolean) {
    const view = box.findView(paper)
    const title = BoxTitle.add(view, 'label', 'title', { layer: 'cells', z: -0.5 })
    title.el.classList.add('box-title')
    title.el.setAttribute('model-id', String(box.id))
    title.el.classList.toggle('is-shown-far', isShownFar)
  }

  protected override highlight({ el, model }: dia.CellView) {
    const texts = [...el.querySelectorAll('text')].map(text => {
      const copy = text.cloneNode(true) as SVGTextElement
      const attributes = {
        fill: INK_COLOR,
        // Keeps lines out of the letters.
        'paint-order': 'stroke',
        stroke: model.attr('body/fill'),
        'stroke-width': Number(text.getAttribute('font-size')) * EDGE,
        'stroke-linejoin': 'round',
        'pointer-events': 'none',
      }
      Object.entries(attributes).forEach(([name, value]) => copy.setAttribute(name, String(value)))
      return copy
    })
    this.el.replaceChildren(...texts)
    this.el.setAttribute('opacity', String(model.attr('root/opacity') ?? 1))
  }
}
