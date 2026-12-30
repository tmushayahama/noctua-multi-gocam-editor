## Why

Lines with right angles around the boxes looked like a wiring diagram, and turned into straight lines when a box was
moved. With more models, the layout made for them was one long strip. The cell drawing has calm, curved lines, and puts
the models around what they share.

## What Changes

- In "Boxes", every line is one smooth curve. It leaves and enters at the sides where it is short and stays out of other
  boxes.
- A line stays the same curve while a box is dragged.
- "Models" in "Boxes" is arranged as in the cell drawing.
- "Cell types" puts the cells in rows that fill the page.
- The graph is drawn at once, so "Arranging the graph..." is gone.

Out of scope: another look for the boxes themselves.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `joined-graph`: smooth lines, also while dragging.
- `cell-layout`: cells in rows.

## Impact

`elkjs` is no longer needed. Nothing changes in the models.
