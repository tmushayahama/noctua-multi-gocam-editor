# Design

## Context

In the 41 vision models two chemicals qualify, both in the cytosol: calcium, made in 12 models and used in 6,
and cGMP, made in 7 and used in 5. Glutamate in the synaptic cleft and calcium outside the cell would too, if
places outside the cell counted.

## Decisions

**A node per chemical, not a line per pair.** Pairs would be 98 lines for two chemicals. A node needs one
line per circle, 30 in all, and says what the chemical is.

**Best guesses until curators answer.** Activators and inhibitors count as used. Chemicals outside the cell
make no links. The 16 common chemicals are those of the Collator prototype. All three are listed as questions
in `docs/research/collator-specs.md`.

**Near-misses connect each box to one other.** A box is connected to the box before it that differs least, so
8 boxes get 7 lines and not 28. Selecting any two boxes shows how they differ, with or without a line.

**Near-misses don't affect the layout.** Showing or hiding them moves nothing.

**By hand means in this view.** What is joined or split by hand is kept by unit, applied after the join
options, and gone after a reload. The buttons say "this view only", and the menu has "Undo" for all of them.

**Obsolete terms are found by name.** GO and the other ontologies put "obsolete" in front, and the model has
the name already.

## Risks / Trade-offs

- [The list of common chemicals is short] → it is one list in the code, and links can be turned off
