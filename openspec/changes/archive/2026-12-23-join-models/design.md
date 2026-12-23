# Design

## Context

See proposal.md for motivation. The join rule was decided and measured in
`docs/research/join-rules.md`; the canvas library in `docs/research/canvas-trial.md`. Models arrive
one by one from the cache added in the `load-models` change.

## Goals / Non-Goals

**Goals:**

- Joining is a plain function of the open models, so options (#4) can be added as arguments
- A joined box and arrow keep every activity and edge behind them, for details (#5) and edits (#9)

**Non-Goals:**

- Keeping dragged positions across a redraw

## Decisions

**Join first, then draw.** `joinModels` turns models into boxes and arrows and knows nothing about the
canvas. The canvas draws what it is given.

**Units are placed in list order.** Each unit joins the first matching box that has none from its own
model, otherwise it starts a new one. A box takes the ID of its first unit, so the same list always
gives the same graph. The 39 vision models give 53 boxes, one more than in the
research, because that count merged two units of the same model.

**Compare only the processes a function is linked to directly.** Their parent processes are listed in
the box but not compared. This reproduces the measured result for the agreed rule. Comparing parents
as well is a stricter rule that curators have not chosen.

**Terms are merged as a tree.** Rows of a joined box are grouped level by level, so a cell type stays
under the location it belongs to.

**Shapes come from the Visual Pathway Editor, cut down.** The unit box and the arrow keep their look.
Comment, evidence and edit icons are left out until something uses them. The molecule is rewritten,
because the original is invisible in `@joint/core` 4.

**`dagre` is called directly** to arrange boxes from top to bottom, as in the Visual Pathway Editor.

**One redraw when loading ends.** Redrawing for each of 39 models would arrange the graph 39 times and
make it jump.

## Risks / Trade-offs

- [The rule merges rod and cone versions, and two complexes with different proteins] → Known and
  accepted. The box lists the terms of both, and #4 adds stricter options.
- [Unjoined molecules crowd shared boxes: the 39 vision models give 120 circles around 53 boxes] →
  Needs a decision from curators; the rule can be added to `joinModels`.
