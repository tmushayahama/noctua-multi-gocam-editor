# Proposal

## Why

The GO-CAM Collator specs decide that units are the same when their enabler and function are, with
process optional. The app joins on enabler and process by default, which was a stopgap.

## What Changes

- "Function" is the default match, and the first choice under "Join options"
- "Process" and "Function and process" can still be chosen

Out of scope:

- The other decisions in the Collator specs, listed in `docs/research/collator-specs.md`

## Capabilities

### Modified Capabilities

- `joined-graph`: what has to match by default
- `join-options`: which choice is the default
- `unit-editing`: which change takes a unit out of a shared box

## Impact

- `src/features/gocam/models/joinOptions.ts`
- The address has `match=process` for the old default, and no `match` for the new one
