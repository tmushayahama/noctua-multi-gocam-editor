# Proposal

## Why

Models also connect without a shared unit: one makes a chemical that another uses. And when a join option
splits a box, the curator has to go through the checks to see what came apart. The GO-CAM Collator specs ask
for both on the graph.

## What Changes

- Chemical links: a node for each chemical that one model makes and another uses at the same location
- Near-misses: a dashed line between boxes with the same enabler and function that are apart, with the reason
- "Treat as same" and "Split this box", which only change the drawing
- New checks: obsolete terms, and chemicals that would link models if they had a location
- "Shared only" moves into a "Show" menu, with a switch for each of the two
- "Hide models that share nothing" becomes "Hide unconnected models", because a chemical link counts too

Out of scope:

- Links between a host and a pathogen. There is no example to check them against
- Keeping what was joined or split by hand in the page address

## Capabilities

### New Capabilities

- `chemical-links`
- `near-misses`: also joining and splitting by hand

### Modified Capabilities

- `join-checks`: the new checks and "Split by hand"
- `graph-tools`: the "Show" menu, and hiding unconnected models
- `cell-layout`: units joined by hand

## Impact

- `src/features/gocam/`: `chemicalLinks.ts` and `nearMisses.ts` (new), `joinServices.ts`, `joinChecks.ts`
- `src/features/pathway/`: the canvas, `shapes.ts`, `viewSlice.ts`, `ShowMenu.tsx` and two detail panels (new)
