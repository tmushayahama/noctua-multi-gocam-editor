# Proposal

## Why

Curators open several models to see them as one pathway. Drawn separately, the same step appears once
per model and the connections between models are lost (#3).

## What Changes

- The open models are drawn together as one graph
- Units from different models that match on enabler, molecular function and biological process are
  drawn as one box, marked with the number of models that share it
- Arrows from all the models are drawn, whatever their relation
- The graph can be moved, zoomed and rearranged

Out of scope:

- Options that change the rule (#4)
- Listing which models are behind a box (#5)
- Search, colors, highlighting and export (#6)
- Boxes for cell types (#7)
- Joining molecules. The rule covers units only, so each model's molecules are drawn separately
- Saving where boxes were moved to

## Capabilities

### New Capabilities

- `joined-graph`: drawing the open models as one graph and deciding which units become one box

### Modified Capabilities

None.

## Impact

- New feature module `src/features/pathway/`, with shapes brought over from the Visual Pathway Editor
- New join step in `src/features/gocam/`
- First use of the installed `@joint/core` and `dagre`
