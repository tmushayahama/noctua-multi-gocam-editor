import { dia } from '@joint/core'

/** Above every line, and below the titles of models and the units. */
const LABELS_Z = -0.75

/** Draws the name of a relation apart from its line, or the lines that come later would run over it. */
export class LabeledLinkView extends dia.LinkView {
  override mountLabels() {
    super.mountLabels()
    const labels = this.findLabelNode(0)?.parentElement
    if (!labels || !this.paper) return
    // Only the line itself is the relation for what looks for those.
    labels.setAttribute('class', 'labels')
    this.paper.getLayerView('cells').insertSortedNode(labels as unknown as SVGElement, LABELS_Z)
  }
}
