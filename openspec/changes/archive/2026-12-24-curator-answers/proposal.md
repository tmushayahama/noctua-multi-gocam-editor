# Proposal

## Why

The curators answered the questions that were built on best guesses, and sent example models (#18, #19). Two
guesses were wrong: chemicals outside the cell do link models, and so does a protein that is an input in one model
and active in another, within one species.

## What Changes

- Chemicals outside the cell make chemical links, and "Join molecules inside the cell" becomes "Join molecules"
- The chemicals that never link are the currency chemicals of the GO wiki, in every form that models use
- Chemical links only connect models that share a species
- Protein links: a dashed line from the unit that has a protein as input to the box where the protein is active in
  another model, unless a relation connects the two boxes already

Confirmed, and unchanged: activators and inhibitors count as using a chemical. The same complex term is enough to
join units of one species, with a mark when the components differ and "Same complex components" as the stricter
option.

Out of scope:

- Rules for a host and a microbe or pathogen (#20). The curators will make them later
- Linking a complex when only one of its components is an input

## Capabilities

### New Capabilities

- `protein-links`

### Modified Capabilities

- `chemical-links`: outside the cell, the chemicals left out, and species
- `join-options` and `joined-graph`: joining molecules outside the cell
- `graph-tools`: a switch for protein links, hiding models, and the export

## Impact

- `src/features/gocam/`: `currencyChemicals.ts` and `proteinLinks.ts` (new), `chemicalLinks.ts`, `joinServices.ts`,
  `exportServices.ts`
- `src/features/pathway/`: the canvas, the key, `viewSlice.ts` and `ProteinLinkDetails.tsx` (new)
