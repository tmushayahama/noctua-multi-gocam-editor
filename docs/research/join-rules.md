# Join rules, measured

The starting idea is to join models on a common activity unit, enabler + MF + BP, with
options to add CC, inputs, outputs and cell types. This page tests that default on the 41 models
built into the curator prototype (fetched 17 December 2026).

## Decided since

Units join on **enabler + MF** by default, from the [Collator specs](collator-specs.md). The suggestion
further down was not taken: cell type and complex components are options, and are off at first. Measured in
the app on all 41 models, 165 units, with the copies of a unit in one model in the same box:

| Same enabler and | Boxes | Shared | Mixed cell types | Mixed MF | Mixed BP | Boxes with "Same cell type" |
| ---------------- | ----- | ------ | ---------------- | -------- | -------- | --------------------------- |
| **MF**           | 63    | 38     | 20               | 0        | 3        | 88                          |
| BP               | 65    | 40     | 23               | 1        | 0        | 88                          |
| MF and BP        | 66    | 40     | 22               | 0        | 0        | 88                          |

- **What MF joins and BP does not:** RGS9BP, the G-protein beta/gamma complex and the SNARE complex, each in
  two different processes.
- **What BP joins and MF does not:** GRK1, as "G protein-coupled receptor kinase activity" in three models
  and "rhodopsin kinase activity" in one.
- **The choice matters only when cell types may mix.** With "Same cell type" on, all three give 28 shared
  boxes.

A unit with a "NOT" function never joins one without it, whatever the rule.

## Results

"Mixed" counts shared units that combine more than one cell type or more than one set of complex
components.

**Rod + cone, 16 models, 57 units**

| Join on                                        | Units after | Shared | Mixed cell types | Mixed complexes |
| ---------------------------------------------- | ----------- | ------ | ---------------- | --------------- |
| Enabler + MF + BP                              | 29          | 16     | 6                | 2               |
| … + complex components                         | 31          | 16     | 4                | 0               |
| … + complex components + cell type             | 35          | 12     | 0                | 0               |
| Prototype default (BP and CC with all parents) | 35          | 12     | 0                | 0               |

**Vision, 39 models, 150 units**

| Join on                            | Units after | Shared | Mixed cell types | Mixed complexes |
| ---------------------------------- | ----------- | ------ | ---------------- | --------------- |
| Enabler + MF + BP                  | 52          | 39     | 22               | 2               |
| … + complex components             | 54          | 39     | 20               | 0               |
| … + complex components + cell type | 74          | 27     | 0                | 0               |
| Prototype default                  | 74          | 27     | 0                | 0               |

For rod models alone or cone models alone, every rule from "enabler" to the prototype's gives the
same result. The rule only matters once a list covers more than one cell type.

## What goes wrong with enabler + MF + BP

**Rod and cone pathways fuse.** Among the 16 models, these units would be drawn once although they
sit in different cells:

- CACNA1F, calcium channel
- RGS9, RGS9BP and GNB5, which end the light response
- the CNG channel complex
- the G-protein beta/gamma complex

The last two are different proteins. The rod CNG channel is CNGA1/CNGB1 and the cone one is
CNGA3/CNGB3. The rod beta/gamma complex is GNB1/GNGT1 and the cone one is GNB3/GNGT2. They carry the
same GO complex term, so any rule that compares only the term treats them as the same thing.

The result is one connected network where the biology has two separate ones.

**A model can lose a unit.** In the vision list, 2 models each contain two GNB5 units that this rule
fuses into one. The prototype's own rule does this too.

## Suggested default

Join when these match:

1. Enabler. For a complex, the GO term **and** its components.
2. Molecular function.
3. Biological process.
4. Cell type, if the model gives one.

Then offer switches:

| Option                        | Default    | Why                                                           |
| ----------------------------- | ---------- | ------------------------------------------------------------- |
| Cell type                     | On         | Without it, rod and cone fuse                                 |
| CC must match                 | Off        | Made no difference beyond cell type in these lists            |
| Parents of the BP must match  | To discuss | The curator added this rule for a real case                   |
| Inputs and outputs must match | Off        | Useful for metabolic pathways; PomBase needs one or the other |
| MF, BP must match             | On         | Switching them off helps find near misses                     |

This keeps the starting idea and gives the same counts as the curator's tuned rule on both lists. It
is also easier to explain than "CC with all its parents".

Whatever the rule, two things should always hold:

- **Two units of the same model are never fused.**
- **A joined unit shows every source model** and marks anything the models disagree on, including
  evidence.

## Joining on chemicals

A chemical made in one model and used in another is a different kind of connection. PomBase found it
makes too many links unless limited to output of one and input of another, at a known location.
Common chemicals need to be excluded. Draw these as links between units, in a different line style,
and keep them off by default.

Molecules in the synaptic cleft were thought to be an exception that should stay separate (rule 4 in
[prototype-review.md](prototype-review.md)). The curators have since said that they are not.

## Limits of this test

- One subject area, human, mostly from one curation effort. Metabolic models could behave
  differently, so the same test should be run on a metabolic list.
- Cell types were compared as written. The prototype also groups subtypes under their parent when it
  draws by cell type.
- Every unit here has a BP and CC, and all but 2 have a cell type. Other models will have gaps, and
  the rule for "missing in one, present in the other" is still open. The safe choice is not to join,
  and to list it as a check.
