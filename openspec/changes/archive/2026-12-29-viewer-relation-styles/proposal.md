## Why

Curators know relations by the legend of the GO-CAM viewer, which the Alliance pathway preview shows. This workbench had
only green, red and gray, so an input looked like an output, and direct like indirect.

## What Changes

- Relations get the colors, dashes and ends of the GO-CAM viewer, in the boxes, the network, the cell drawing and the
  preview of a model.
- The key lists the relations of the open graph, in the order and nearly the words of that legend.
- What the app works out itself (chemical links, protein links, near-misses) is dotted, because dashed now means indirect.
  Protein links become teal and near-misses brown, since the legend has purple and pink.
- Molecules in the plain boxes and the network are teal, as in the GO-CAM viewer.

Out of scope: the white and gold of units. White boxes outlined in the color of their model, and gold where models meet,
are what this workbench is for. The cell drawing keeps its own colors for units and molecules.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `joined-graph`: how each relation is drawn.
- `graph-tools`: what the key lists.
- `chemical-links`, `protein-links`, `near-misses`: dotted lines.

## Impact

Only the drawing. What is in a model, and what is saved, stays the same.
