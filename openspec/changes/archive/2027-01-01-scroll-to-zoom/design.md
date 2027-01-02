## Decisions

- **One wheel handler for all drawings,** so they feel the same. Cytoscape's own is much slower with a mouse. One notch is
  15%, as in `d3-zoom`.
- **The inside of a box is background.** In "Models" the boxes fill most of the page, so without scrolling there would be
  few places left to move the view from. In "Cell drawing" the membrane moves the box too.
- **A click is told from a drag by distance,** 5 pixels. JointJS counts events, so a quick rectangle that ended on a box
  was also a click on it, and took it out of the selection.
