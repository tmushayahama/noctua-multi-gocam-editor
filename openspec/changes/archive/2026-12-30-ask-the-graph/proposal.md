## Why

The graph showed that models meet, but couldn't answer the questions curators open models together for: what does GRM6
lead to, how does it reach TRPM1, and through which models? Curators also work in tables, and there was none.

## What Changes

- The details of a box say how many boxes lead to it and how many it leads to. Choosing one of them lists these, the
  nearest first, and fades the rest of the graph.
- With two boxes selected, the details show the shortest way from one to the other, with the relation and models of each
  step. "Find the way to..." chooses the second box from a list.
- "Table" is a new view: a row for each unit or molecule, to sort, filter and download.
- The overview shows how much every two models have in common.

Out of scope: all ways between two boxes instead of the shortest, and editing in the table.

## Capabilities

### New Capabilities

- `flow-tracing`: what leads to a box, what it leads to, and the way between two boxes.

### Modified Capabilities

- `graph-viewers`: the table.
- `graph-tools`: how the models connect.

## Impact

Nothing changes in the models. The page address can have `view=table`.
