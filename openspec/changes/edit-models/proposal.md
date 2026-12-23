# Proposal

## Why

Curators see problems in the joined graph that they can only fix by opening each model in the Visual
Pathway Editor. They need to change one unit in one model (#9) and the same term in many models, and
to know when someone else changes a model they have open.

## What Changes

- Add, edit and delete units and molecules, with their terms and evidence, in one chosen model (#9)
- Add, edit and delete relations between units of the same model (#9)
- Change the process, location, cell type or anatomy of many units at once, saved model by model with
  a result for each
- A notice when an open model is changed by someone else, with a button to reload it
- Suggestions of related models, with the reason

Out of scope:

- Creating, copying or deleting models, and editing their title, state or comments
- Undo
- Copying units between models
- Comments on terms, relations and evidence

## Capabilities

### New Capabilities

- `unit-editing`: changing one unit or molecule in one model
- `relation-editing`: changing the relations between units of one model
- `bulk-editing`: changing a term of many units in many models
- `outside-changes`: noticing changes made by other people
- `related-models`: finding models to open next

### Modified Capabilities

None.

## Impact

- New `src/features/editing/`, `src/features/search/` and `socket.io-client`
- `src/features/gocam/`: a save replaces the one model it changed, and models keep their groups
- `src/features/pathway/`: arrows can be selected, and the layout is kept when a model changes
- Writes to Noctua through Barista's `m3BatchPrivileged`
