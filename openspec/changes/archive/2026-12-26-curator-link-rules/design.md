# Design

## Decisions

**Compare pairs, then group them by place.** Each end that makes a chemical is compared with each end that uses it in
another model. Pairs that can meet are grouped by species, location and cell type, with one node per group. One key per
molecule would not do, because a molecule without a location can be in several places. It then gets a line to the node of
each, so the places stay apart.

**The nearest cell type counts.** A molecule in an ON-bipolar cell that is part of a cone bipolar cell is in an ON-bipolar
cell, as in the prototype of the curators.

**Taking the cell type from the units is provisional.** The curators call it risky, for example for a transporter, whose
input and output are on different sides of a membrane. It only counts when the molecule has no cell type itself, and is
in one function, so it is easy to change.

**Only what is unclear is drawn as a near-miss.** Different cell types are listed in the checks. With the 41 vision
models that is two chemicals in 21 and 14 circles, and lines between all of them would hide the graph.

**Parts of a complex are protein links.** They have the same color and switch, with another label. Both say that a protein
has a part in two models, and the key stays short.

**No label for a missing location on the node.** The line to the molecule says it, which shows in which model it is
missing.

## Checked with the curators' example sets

Every link they list is found, with "Same location" on as in their prototype, and none that they don't list. Without it,
which is the default here, only the rod models change, as they say: sodium links too, and one calcium node covers both
sides of the membrane.

| Set                       | Shared units | Chemical links                | Has input | Part of complex |
| ------------------------- | ------------ | ----------------------------- | --------- | --------------- |
| Rods                      | 2            | Calcium, cGMP (flagged)       | 1         | 0               |
| Metabolism, fission yeast | 3            | Ubiquinol                     | 7         | 4               |
| Metabolism, human         | 4            | None                          | 0         | 0               |
| Signaling                 | 8            | None                          | 2         | 0               |
| Gut bacteria and human    | 1            | Serotonin (flagged)           | 0         | 0               |

Their table has 4 inputs for signaling, because it counts each model. Two models share those boxes, so there are 2 lines.

## Risks / Trade-offs

- [More lines with many models, now that the location doesn't have to match: the 41 vision models have 11 chemical nodes
  instead of 4] → "Same location" gives 6, and the key has a switch
- [Across a membrane, calcium that one model brings into the cell links to calcium that another takes from outside] → this
  is what the curators decided for the default
