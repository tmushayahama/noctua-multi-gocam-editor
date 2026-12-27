# Viewers, a popup to choose models, and saved lists

## Why

The curators' prototype of 2026-12-24 shows what they expect to see: plain boxes, a frame per model, and gold boxes where
models meet. The page draws units as proteins with bumps instead, which reads as decoration. Choosing models happens in a
small panel under a text field, without a way to see a model before opening it, and a set of models that took work to
find is lost when its address is.

## What Changes

- Three viewers of the same graph: "Boxes", drawn as in the prototype and shown first; "Network", a map of how the
  models or their units connect; and "Cell drawing", what is shown now
- **BREAKING** The first layout is a frame per model. A shared link without a layout opens in it, not in "Flow"
- Boxes show the enabler and the function. "All terms" shows the rest, as now
- "Find models" opens a popup with filters, results and a preview of a model: its details, a small drawing, and what it
  shares with the open models
- Curators and groups are found by typing their name, several can be chosen, and models can be limited to a period
- Lists of models can be named, saved in the browser, opened again, downloaded and opened from a file

## Capabilities

### New Capabilities

- `graph-viewers`: what each viewer shows, and changing between them
- `model-picker`: the popup to choose models, and the preview of a model
- `saved-lists`: lists of models that are kept, downloaded and opened from a file

### Modified Capabilities

- `model-search`: more filters, several of each, and what is found by typing
- `graph-tools`: colors in the viewer "Boxes"
- `model-layout`: shown first

## Impact

- `src/features/pathway` (canvas, key, toolbar), `src/features/gocam` (search, list of models), the top bar
- New libraries, only loaded for "Network": `cytoscape` and `cytoscape-fcose`
- Out of scope: the linking rules of 2026-12-24 (a change of their own), lists shared between curators, and saving
  positions of boxes
