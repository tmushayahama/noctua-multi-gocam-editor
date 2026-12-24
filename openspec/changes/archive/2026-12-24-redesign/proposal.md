# Proposal

## Why

The page looked like a set of stock controls around a drawing. Nothing in it said biology, or showed its one idea,
that several models meet in the same units: a model had a color in one layout only, and zoomed out the arrows and the
names were hard to make out.

## What Changes

- The page is drawn as a cell. The header is outside it, its lower edge is the membrane, and the graph is inside
- A unit is a protein with a shape of its own for each enabler, a molecule is a ball, and a cell type or organelle has
  a membrane
- Each model has one color everywhere: a small cell in the list of models, a bead on its boxes, and beads next to what
  it says in the details
- A "Key" says what the colors and lines mean. It takes over the "Show" menu and the "Color" choice
- With nothing selected, the panel says how much is shared and lists the units that most models have
- An inhibition ends in a bar, so it can be told from an activation without color
- Zoomed out, names are never broken inside a word, and lines and arrowheads stay visible
- Buttons to zoom, with the size in percent. "Fit to window" keeps clear of the panels
- With no model open, the page says what to do
- New colors, fonts and spacing in the toolbar, panels, menus and dialogs

Out of scope:

- What joins, how the graph is arranged, and what an edit does
- A dark theme, and a layout for phones

## Capabilities

### Modified Capabilities

- `graph-tools`: the key, the overview, zoom, and where the options are
- `box-details`: when the number of models is shown next to a term
- `model-layout`: where the mark for each model is described
- `joined-graph`: beads on every box, and how arrows end
- `model-loading`: the heading of the list, and the page without models

## Impact

- `src/app/layout/`: the header, and the new `Membrane`
- `src/features/pathway/`: shapes, colors, canvas, toolbar, panel, and the new `blobs`, `CellShapes`, `GraphKey`,
  `Overview`, `EmptyGraph` and `DetailParts`
- `src/features/gocam/components/`: the list of models, and the new `ModelColors`
- `src/features/editing/components/` and `src/@noctua.core/`: looks only
- Exporting a picture reads the font of the page from Google Fonts once more, to put it in the file
