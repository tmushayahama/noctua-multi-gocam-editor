# Proposal

## Why

Units join only when enabler, function and process all match, so one protein doing the same step is
drawn twice when two curators chose a broader and a narrower function. The rule for now is enabler and
process. The GO-CAM Collator specs use enabler and function instead, so a curator needs to be able to
compare the two on their own models.

## What Changes

- Units join when their enabler and process match. The function no longer has to
- When a model has two units that could join the same box, the one with the same function does
- The curator can choose "Process", "Function", or "Function and process" under "Join options". The
  choice is part of the shared link
- A shared box lists every function its models give
- The checks list shared boxes that mix functions or processes

Out of scope:

- The rest of the Collator specs, compared in `docs/research/collator-specs.md`
- Joining two units of the same model
- Matching broader or narrower terms

## Capabilities

### Modified Capabilities

- `joined-graph`: what has to match, and which of two units in a model joins
- `join-options`: choosing what has to match
- `join-checks`: reasons follow the chosen rule, and mixed functions and processes are listed

## Impact

- `src/features/gocam/`: the join rule and the checks
- `src/features/pathway/`: the "Join options" menu
- `src/features/editing/`: the notice about shared boxes in the edit dialog follows the chosen rule
- New `match` parameter in the page address
