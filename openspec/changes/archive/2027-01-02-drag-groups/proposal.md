## Why

Dragging an empty place inside a model or cell box moved the whole view. People expect it to move that box, as in
Cytoscape.

## What Changes

- Dragging the inside of a model or cell box moves the box with everything in it, as its title does.
- A box that is large enough to fill the view moves the view instead, or there would be no way out of it.
- The pointer shows which of the two will happen.

Out of scope: Shift and drag still selects, a click there still clears the selection, and "Network" has no such boxes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `joined-graph`, `model-layout`, `cell-layout`: what dragging inside a box moves.

## Impact

Only the drawing changes, no model.
