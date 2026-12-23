# Design

## Context

See proposal.md for motivation. Measured on the 41 vision models (165 units):

| Same enabler and     | Boxes | Shared | Mix cell types | Mix functions | Mix processes |
| -------------------- | ----- | ------ | -------------- | ------------- | ------------- |
| Process              | 66    | 41     | 24             | 1             | 0             |
| Function             | 64    | 39     | 21             | 0             | 3             |
| Function and process | 67    | 41     | 23             | 0             | 0             |

With "Same cell type" on, all three give 90 boxes, 28 of them shared.

## Goals / Non-Goals

**Goals:**

- Changing the default later is one line
- Editing follows the rule the curator is looking at

**Non-Goals:**

- Joining on the enabler alone

## Decisions

**One choice of three, not two checkboxes.** With checkboxes both could be off, which would join
everything a protein does.

**Joining takes two passes.** The first joins units with the same function and process, the second joins
the resulting boxes by the chosen rule. In one pass, a unit could take the place of a better match that
comes later. Two passes give the same boxes for these models in any order.

**The choice is left out of the address when it is the default**, like the other options.

## Risks / Trade-offs

- [Enabler and process can join two different activities of one protein] → "Mixed functions" lists them.
  In the vision models it is only GRK1, with a broader and a narrower term for the same step.
- [If the default changes, links made before then open with the new one] → The app is not in use yet.
- [Changing "Process" for a box joined on function can overwrite processes that differ on purpose] → The
  preview shows the old and new term of every unit, and models can be unticked.
