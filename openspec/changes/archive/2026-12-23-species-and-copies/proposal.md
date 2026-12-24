# Proposal

## Why

The GO-CAM Collator specs decide that a set has one host species, and that all copies of a unit in one
model go in the same box. The app ignores species, so a human and a mouse complex with the same GO term
become one box, and it keeps copies apart. About 1 in 8 of the models in Noctua has a unit more than once.

## What Changes

- Units of two species never join, and the page says when the open models are of more than one
- The list of models shows the species of each
- All copies of a unit in one model are in one box, marked "×2", and count as one model
- Each copy has its own **Edit** and **Delete**, and dialogs say or ask which copy is meant
- Copies can be related to each other, and that relation is drawn as a loop

Out of scope:

- Links from a pathogen model to its host
- Changing a term in only some copies at once. **Change a term** changes all of them, and **Edit** one

## Capabilities

### Modified Capabilities

- `joined-graph`: copies, species, and what a box counts
- `join-options`: joining molecules of copies
- `join-checks`: reasons about species and copies
- `box-details`: copies in the details
- `model-loading`: the species of a model
- `unit-editing` and `relation-editing`: which copy is changed

## Impact

- `src/features/gocam/`: the parser, `joinServices.ts`, `joinChecks.ts`, the new `copies.ts` and
  `speciesApiSlice.ts`, and the list of models
- `src/features/pathway/` and `src/features/editing/`: wherever a box was taken to have one unit per model
- One more request to Barista, `/search/taxa`, for the names of species
