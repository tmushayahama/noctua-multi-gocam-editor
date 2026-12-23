# Proposal

## Why

The editor opens to a placeholder. Everything else in the app needs several GO-CAM models loaded
side by side, so this comes first (#2).

## What Changes

- A side panel where the curator pastes model IDs to open them, and sees which models are open
- The open models are kept in the page address, so a link opens the same set
- Adding or removing one model leaves the others alone
- A model that can't be opened says why; the others still open
- Logging in or out returns to the same set of models
- Everything read from a model records which model it came from, because editing depends on it

Out of scope:

- Drawing or joining the models (#3)
- Finding models by search or from the landing page (#12)
- Reloading when someone else changes a model (#11)

## Capabilities

### New Capabilities

- `model-loading`: choosing which GO-CAM models are open, loading them, and reporting problems

### Modified Capabilities

None.

## Impact

- New feature module `src/features/gocam/`
- `src/app/MultiGocamEditor.tsx` shows the panel instead of the placeholder
- Login and logout links are built from the current address instead of the first one
- Reads models from Barista without a token; no new dependencies
