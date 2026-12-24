# Proposal

## Why

The GO-CAM Collator specs let a curator require more to match than the app does: anatomy, happens during,
inputs and outputs on their own, and the same neighboring units. They also show what each option costs, so
the curator doesn't have to try them one by one.

## What Changes

- New join options: "Same anatomy", "Same "happens during"" and "Same downstream units"
- "Same inputs and outputs" becomes "Same inputs" and "Same outputs"
- "Happens during" is its own field. It counted as one of the unit's processes, because GO files phases there
- Each choice shows how many shared boxes there would be after a click
- "Default" and "PomBase-like" set the whole rule in one click

Out of scope:

- Comparing where an input or output is. Only the chemical or protein counts
- Matching broader and narrower terms

## Capabilities

### Modified Capabilities

- `join-options`: the new options, the numbers and the presets
- `join-checks`: a reason for each new option
- `box-details`: "Happens during" as a field

## Impact

- `src/features/gocam/`: `joinOptions.ts`, `joinServices.ts`, `joinChecks.ts`, `unitFields.ts`
- `src/features/pathway/`: the "Join options" menu and `useGraphOptions.ts`
- An address with `join=io` no longer has an effect. The app has not been released, so no one has one
