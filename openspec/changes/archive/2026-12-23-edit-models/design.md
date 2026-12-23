# Design

## Context

The app shows many models as one graph and keeps, for everything drawn, the model and individuals it
came from. Noctua is changed through Barista's `m3BatchPrivileged`, which passes a list of steps to
Minerva. What Minerva does was checked against a local copy of both servers:

- A batch can name only one model.
- **A batch that fails keeps the steps before the failing one** in server memory. Every reader sees
  them, and the next `store` by anyone makes them permanent. `reset` drops them.
- Errors come back with HTTP status 200.
- `store` and `get` at the end of a batch give back the whole model.
- Replacing the type of an individual keeps its relations and evidence.
- Removing an individual or a relation removes its evidence, even evidence that was also put on a new
  relation in the same batch.
- Minerva adds the curator, group and date itself.
- The `packet-id` of a request is repeated in the notice Barista sends to every open page.

## Goals / Non-Goals

**Goals:** edits that change exactly one model per save, never leave half a change behind, and keep the
curator's place in the graph.

**Non-Goals:** undo, editing model titles and states, copying between models, comments.

## Decisions

### A draft tree, and only the differences are sent

A dialog edits a tree of terms (`TermDraft`) made from the unit. Saving compares it with the unit as it
was when the dialog opened and sends only the steps needed. Changed terms are replaced in place.
Sending the whole unit again was rejected: it would give all its evidence a new date and curator.

### One table of slots

`SLOTS` says what each kind of term is called, how it is attached, what the search offers and what can
be attached to it. The form, the reading of a unit and multiple edits all use it. Terms it doesn't know
are shown and can be removed, but not changed.

### A failed save is undone

After any failure in Minerva the app sends `reset` and shows the model it gives back. When Barista turns
the request down, for example because the login has expired, there is nothing to undo. `reset` also drops changes
that someone else made and has not stored, but the editors in use store with every save. If the reset
fails as well, the message says that Noctua may hold part of the change.

### Only the changed model is replaced

The answer to a save goes into the cache of that model. The graph is joined again, and the canvas puts
every box that is still there back where it was. A box that split off is placed next to the one it came
from.

### Changes by others come from Barista's socket

Each request gets an ID that is remembered before it is sent, so the page can tell its own notices from
others. A model with a notice can't be saved until it is reloaded. Reloading on its own was rejected,
because the graph would change under the curator.

### Multiple edits are planned first, then saved in order

`planChange` gives, for each unit, the old term or the reason it is skipped. The dialog shows that plan
and saves it one model at a time, so Noctua is not flooded and each model has its own result. The plan
is made from the models as they were when the dialog opened, so a retry sends the same change.

### Term search as a script

The term search answers with its cross-origin header twice, which browsers refuse. Like the Visual
Pathway Editor, the app reads it as a script (JSONP).

### Related models by gene product

Noctua's search finds models with *all* the gene products it is given, so each one is its own request.
It is limited to 20 gene products, four at a time, and the list says so when there are more.

## Risks / Trade-offs

- Someone else's change can arrive while a save is on its way. Minerva then applies the save to the
  newer model, and the answer shows both. → Accepted; it is how the other editors work.
- Two people using a model during a reset can get a passing error. → The dialog stays open and can be
  saved again.
- The term search is only reachable over http. → Noctua is served over http too.
