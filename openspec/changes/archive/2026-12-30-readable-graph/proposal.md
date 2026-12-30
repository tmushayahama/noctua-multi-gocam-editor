## Why

Opening five models showed half of the graph behind the panels, with long lines straight through boxes and other models.
Zoomed out, some chemicals had no name, and genes had names of all sizes.

## What Changes

- In "Boxes", lines go around the boxes, with straight parts and round corners. The boxes are placed to make that short.
- The graph opens as a whole when its names can be read at that size. If not, it opens on one model, as before.
- The name of a relation is on a part of its line where it covers no box and no other name, if there is one.
- Zoomed out, genes have names of the same size, every chemical has a name, and model titles take two lines.
- The page says "Arranging the graph..." while it works out the places.

Out of scope: the network and the cell drawing keep their layouts.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `joined-graph`: lines around boxes, and what happens to them when a box is dragged.
- `model-layout`: what is in view when the graph opens.
- `graph-tools`: names when zoomed out.

## Impact

Only the drawing. What is in a model, and what is saved, stays the same. The build gets one more dependency, `elkjs`
(EPL-2.0 or GPL-3.0), in a file of its own.
