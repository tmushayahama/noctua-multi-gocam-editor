# Proposal

## Why

A joined graph of tens of models is hard to read and to trust. A curator needs to make the join rule
stricter, see what is behind a shared box, find things, see where they happen, and learn why units
did not join (#4, #5, #6, #7, #8).

## What Changes

- Options that make the join rule stricter, and one that joins molecules inside the cell. All are off
  by default and part of the shared link (#4)
- A details panel that lists the models behind a box, their terms and evidence, and where they
  disagree (#5)
- Search, colors, highlighting one model, showing only shared boxes, less text when zoomed out,
  selecting several boxes, and a PNG export (#6)
- A layout with a box per cell type and organelle boxes inside (#7)
- A list of units that did not join and shared boxes that mix cell types or components (#8)

Out of scope:

- Any change to a model
- Saving where boxes were moved to
- Nesting a cell type inside its broader type

## Capabilities

### New Capabilities

- `join-options`: making the join rule stricter
- `box-details`: seeing the models, terms and evidence behind a box
- `graph-tools`: finding, coloring, filtering, selecting and exporting
- `cell-layout`: arranging the graph by cell type
- `join-checks`: explaining why units did not join

### Modified Capabilities

- `joined-graph`: matching and molecules follow the join options, and dragging the background with
  Shift selects instead of moving the view

## Impact

- `src/features/gocam/`: evidence is read from the models, and unit fields get one shared definition
- `src/features/pathway/`: toolbar, side panel, layouts and canvas styling
- New `join` and `layout` parameters in the page address
