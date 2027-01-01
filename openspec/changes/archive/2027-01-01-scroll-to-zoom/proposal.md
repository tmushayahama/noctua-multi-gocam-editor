## Why

Scrolling moved the graph, and zooming needed Ctrl. In Cytoscape, and in our own "Network", scrolling zooms.

## What Changes

- Scrolling zooms at the pointer, in every drawing and at the same speed. Ctrl is no longer needed.
- Dragging anything empty moves the view, also inside a model or cell box. Such a box is moved by its title.
- A quick drag is no longer taken for a click.

Out of scope: the table, which still scrolls.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `joined-graph`: scrolling zooms.
- `cell-layout`, `model-layout`: a box moves by its title.
- `graph-tools`: the inside of a model or cell box counts as background when selecting.

## Impact

On a touchpad, two fingers zoom instead of moving the view.
