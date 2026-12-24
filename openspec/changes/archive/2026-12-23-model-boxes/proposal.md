# Proposal

## Why

In "Flow" a curator can't see which model a unit is from without clicking it. The GO-CAM Collator prototype
draws a box per model with the shared units between them, which is the clearest view of how a few models
connect. The specs also ask for a way to leave out models without a link.

## What Changes

- A third layout, "Models": a box per model with its title and its own units, and shared boxes between them
- A shared box has a dot in the color of each of its models
- A model that is not in production has a dashed outline
- This layout opens on the model that shares the most, large enough to read
- Models can be hidden without closing them: one by one, or all that share nothing

Out of scope:

- Keeping hidden models in the page address. Like colors, it is a way of looking at the graph
- Moving a unit to another model by dragging it there

## Capabilities

### New Capabilities

- `model-layout`: the layout with a box per model

### Modified Capabilities

- `cell-layout`: there are three layouts now
- `graph-tools`: hiding models

## Impact

- `src/features/pathway/graph/`: `modelBoxes.ts` (new), `camCanvas.ts`, `layout.ts`, `shapes.ts`
- `src/features/pathway/`: `useVisibleModels.ts` (new), `useJoinedGraph.ts`, `viewSlice.ts`, the toolbar
- `src/features/gocam/components/`: the list of models
