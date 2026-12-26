# Proposal

## Why

The curators revised their specs on 24 December 2026, after answering our questions (#18, #19). They now say what to do
when a model leaves something out, and add a rule for a protein that is part of a complex. Their example sets come with
the links to expect. The app found most of them, but not cGMP, serotonin and the parts of complex II.

## What Changes

- The location of a chemical only has to match with "Same location" on. A missing location no longer prevents a link. The
  line says "location not stated"
- Chemicals in different cell types never link, except outside the cell. The cell type is that of the molecule, or else
  of the units that make or use it. When it could be several, that is a near-miss
- Currency chemicals do link when a unit uses them for something specific: as activator or inhibitor, or as its only
  input or its only output
- A protein that is active in one model and part of a complex in another gets a link, "part of complex"
- A protein link is left out only when the shared box shows the connection already. It used to be left out when any
  relation connected the two boxes
- Marks: "Parts differ", "Parts not listed" and "Function unknown". The checks also list models without links
- A model of a human and a microbe counts as human for complexes, when the other models are human

Out of scope:

- Rules for a host and a microbe (#20)
- Stricter matching of complexes on their parts, beyond the option that exists
- Matching broader and narrower terms
- Listing other forms of currency chemicals in the checks

## Capabilities

### Modified Capabilities

- `chemical-links`: location, cell type, species and currency chemicals
- `protein-links`: parts of a complex, and which links are left out
- `near-misses`: chemicals whose cell type is unclear
- `join-checks`: parts, unknown functions, chemicals and models without links
- `box-details`: the marks for parts and unknown functions
- `joined-graph`: models of two species

## Impact

- `src/features/gocam/`: `chemicalLinks.ts`, `proteinLinks.ts`, `joinChecks.ts`, `nearMisses.ts`, `joinServices.ts`,
  `exportServices.ts`, `unlinkedModels.ts` (new) and the lists in `data/`
- `src/features/pathway/`: the details, and small changes in the canvas and the key
- The exported graph gives a chemical link a list of locations and a cell type, instead of one location
