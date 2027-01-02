## Why

A review of the code (`docs/reviews/2027-01-01-code-review.md`) found 13 bugs. Six can damage a model or lose what a
curator entered, so they have to be fixed before anyone saves to a real Noctua.

## What Changes

- A term is only deleted when nothing else in the model uses it. Editing one term never deletes another.
- Changes made by others are not missed while a model is read or while the connection is lost.
- A model can be reloaded from inside a dialog, which keeps what was entered when it still fits.
- A dialog whose model closes no longer takes the whole page with it.
- Hiding, highlighting and "Network" show what they should.
- Several references stay several, and a relation that is there already is not added twice.
- "Find related models" shows what it has when a part of the search fails.

Out of scope: links to the Visual Pathway Editor contain the login token, which is how Noctua passes it on. Whether that
should change is for the owner of Noctua to decide.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `unit-editing`, `bulk-editing`, `relation-editing`: what is deleted, what can be changed, and what is refused.
- `outside-changes`: when a model may be out of date, and reloading it in a dialog.
- `graph-tools`, `graph-viewers`: hidden and highlighted models, and what looks selected in "Network".
- `model-loading`, `related-models`: trying again, and partial results.

## Impact

Edits still change one model per save, and a failed save is still undone. Some saves that deleted a term now only remove
its relation.
