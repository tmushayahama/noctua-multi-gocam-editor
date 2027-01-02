## Why

The panels take a third of the page, also while a curator only looks at the graph. What a curator moved was gone after a
reload, and a wrong move could not be taken back. In a dense graph it was hard to see which lines belong to a box.

## What Changes

- The panels beside the graph can be made wider or narrower, and hidden. The browser remembers it.
- Pointing at a box or line fades everything it has nothing to do with.
- Moves can be taken back one by one, and "Arrange again" puts everything back as the app had placed it.
- The browser keeps how a set of models was arranged, so the graph opens the way it was left.
- Lines between the same two boxes run side by side, each with its own name. Names and titles cover each other less.
- "Hide unconnected units" in the key leaves out what has nothing to do with another model.
- "Checks" lists common chemicals in another form than the one in GO's list.

Out of scope: a map of the whole graph, saving places in the models, and "Flag for curator".

## Capabilities

### New Capabilities

- `side-panels`: resize and hide what is beside the graph.
- `arrangements`: undo moves, arrange again, and keep an arrangement in the browser.

### Modified Capabilities

- `graph-tools`: pointing at a box, and hiding unconnected units.
- `joined-graph`: names of relations and titles, and a redraw that keeps what was moved.
- `saved-lists`: a list opens as it was arranged.
- `join-checks`: other forms of common chemicals.

## Impact

No model is changed. Arrangements stay in the browser of the curator, so a colleague who opens the same link sees the
graph as the app arranges it.
