# Design

## Context

The Collator prototype has one column per model and was tried with three models. With 41 models, one row of
columns was too wide for "Fit to window", even at the smallest zoom.

## Decisions

**Columns in rows.** The columns go from left to right and start a new row at 6,000 units, which is about 4
to 8 models. The model that shares the most comes first, and each next one goes to the end it shares the most
with. A shared box is to the right of the middle one of its models.

**Loose things stand three in a row.** Many models have only molecules left when all their units are shared.
Side by side they made boxes 10 molecules wide.

**A rearrangement when a unit changes place.** Normally everything stays put after an edit. In this layout a
unit that becomes shared has to leave its model's box, so the graph is arranged again and the selected box is
brought into view.

**Hidden is as good as closed for the graph.** Numbers of models, checks and edits of many models leave hidden
models out, so an edit never changes something that can't be seen. Only the list and unsaved changes keep them.

## How many models

The vision models, starting with the three example models and always adding the one that has the most enablers
in common, in a window of 1,600 by 950:

| Models | Boxes | Shared | Models with nothing of their own | Zoom to fit |
| ------ | ----- | ------ | -------------------------------- | ----------- |
| 3      | 10    | 2      | 0                                | 30%         |
| 6      | 16    | 8      | 0                                | 16%         |
| 10     | 21    | 9      | 0                                | 17%         |
| 16     | 22    | 15     | 7                                | 16%         |
| 25     | 32    | 20     | 7                                | 15%         |
| 41     | 63    | 38     | 9                                | 11%         |

It is useful up to about 10 models. From 16 on, many boxes are empty because everything in them is shared,
arrows cross between the rows, and a shared box is far from some of its models. "Flow" is better there.

## Risks / Trade-offs

- [Titles can't be read when zoomed out] → the list shows each model's color, and hovering a box its title
- [Colors get hard to tell apart above about 10 models] → "Highlight" fades the others
