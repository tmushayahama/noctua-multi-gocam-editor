# Design

## Context

See proposal.md for motivation. The join rule and its options were measured in
`docs/research/join-rules.md`. The graph is already a plain function of the open models, and every box
keeps the units behind it.

## Goals / Non-Goals

**Goals:**

- One definition of a unit's fields, used by the rows, the details, the options and the checks
- A shared link opens the same graph: the options and the layout are in the address

**Non-Goals:**

- Sharing colors, highlighting, the selection or box positions in the link

## Decisions

**Options add fields to the join key.** Each option names the fields it compares, so a stricter rule
is a longer key and not another algorithm. A missing value matches only another missing value.

**Cell types are recognized by their `CL:` ID.** Minerva gives cell types and anatomy the same root
type, so nothing else tells them apart.

**The cell type layout always keeps cell types apart.** A box can only be drawn in one cell, so "Same
cell type" is on and locked there. A shared rod and cone box becomes one box per cell. The option goes
back to what the curator chose when they leave the layout.

**Molecules join only inside the cell, and only as an option.** Outside the cell the same ion is far
from itself, and one circle for all of them pulls the graph together. Off by default because curators
have not decided on it.

**The layout is recursive.** A cell box is arranged like a graph of its own and then placed as one
node, so the same function does organelles, cells and the page.

**Text is hidden by CSS when zoomed out.** One class on the canvas switches between rows and a large
name. Changing every shape on each zoom step would be slow with 39 models.

**The PNG is drawn from the canvas's own SVG**, with styles and fonts written in, at no more than 8000
pixels on the longer side, which browsers can still draw. No library is needed.

**Changes to the address start from the address itself**, not from the last render, so two quick clicks
both count.

## Risks / Trade-offs

- [Molecules outside the cell are drawn in rows above and below the cells] → They belong to no cell.
  The "Join molecules inside the cell" option leaves them apart on purpose.
- [With many models, some model colors look alike] → Highlighting and the details panel tell them apart.
- [The cell type layout of 39 models takes about four seconds on a busy computer] → It runs once per
  change of options or models, not while moving around.
