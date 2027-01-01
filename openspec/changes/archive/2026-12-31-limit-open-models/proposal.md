## Why

Every open model is read from Noctua on its own. Nothing stopped a curator from opening hundreds together, which would
strain the server.

## What Changes

- At most 47 models can be open together, however they are opened: chosen, pasted, from a file, a saved list, the related
  models or a link.
- In the popup to find models, at most 47 can be ticked. It says when they don't fit next to the open ones.
- What does not fit is left out, and the page says how many.

Out of scope: how many models are read at the same time, and the landing page.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `model-loading`: at most 47 open models.
- `model-search`: at most 47 chosen models.

## Impact

A link or a saved list with more than 47 models opens only the first 47. Nothing changes in the models.
