# Design

## Context

Measured on the 41 vision models (165 units), joining on function:

| Also require          | Boxes | Shared |
| --------------------- | ----- | ------ |
| Nothing               | 63    | 38     |
| Same cell type        | 88    | 28     |
| Same anatomy          | 63    | 38     |
| Same location         | 71    | 37     |
| Same components       | 67    | 39     |
| Same "happens during" | 63    | 38     |
| Same inputs           | 80    | 37     |
| Same outputs          | 67    | 37     |
| Same downstream units | 84    | 43     |
| PomBase-like          | 85    | 35     |

None of these models uses "happens during", and few give an anatomy.

## Decisions

**A downstream unit is its relation, enabler and function.** Its ID differs in every model, and the box it is
in depends on the rule, which would make the rule depend on itself.

**The numbers are for a click, not for the option.** For one that is on, the number is what turning it off
gives. All of them take about 30 ms for 41 models, and only while the menu is open.

**Inputs and outputs are compared without their location.** The Collator prototype compares it too, so in the
three example models it keeps the CNG channel apart, where one model has the calcium at the "cytoplasmic side
of plasma membrane" and another in the "cytosol". The details would show no difference to explain that.

## Risks / Trade-offs

- [A stricter rule can give more shared boxes, when one splits into two that are both shared] → the menu says
  what is counted
