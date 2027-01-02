# Code review, 2027-01-01

A review of everything in `src/`, at commit `20c297f`. Line numbers are from that commit.

**Since then, on 2027-01-02:** all 13 bugs and most of the smaller risks were fixed (OpenSpec change
`fix-review-findings`). What is left:

- **Login token:** unchanged. It is how Noctua passes the login on, so it is not for this app to decide.
- **Missing tests:** there are now some for what is deleted, for joining molecules and for missed changes. Validation and
  most of joining and multiple edits still have none.

The rest of this page is the review as it was written.

**Start with 1, 2 and 7.** Bugs 1 to 3 share a cause: the app decides what to delete without checking everything that
still uses it.

## How it was checked

- "Reproduced" means a throwaway test showed it. "Read only" means it was found in the code and not run.
- Real data: the 41 vision models of the curators' prototype, and a random sample of 6,000 production models.
- Type-check, lint, the 21 unit tests and a production build pass.
- The e2e test was not run, because another dev server was using port 4205.

## Can damage or lose data

### 1. Editing a unit deletes terms that have no readable ID

Reproduced. `src/features/editing/services/draftServices.ts:160`, `src/features/editing/services/operations.ts:155`

- `createDraft` gives such a term `term: null`, `removeEmptyTerms` drops it, and `getUnitOperations` then removes it from
  the model. Changing only the process also sent a "remove" for an untyped location.
- In "Change a term", the same unit throws an error (`operations.ts:130`). The dialog stays on "Saving..." with Cancel
  disabled.
- 39 of the 6,000 production models have individuals without a term. Whether those belong to units was not checked.

**Fix:** keep every term that is in the original, and handle a null `term` in `visit`.

### 2. Deleting a unit can remove terms used elsewhere

Reproduced. `src/features/editing/services/draftServices.ts:101`

- `getSharedUids` only looks at units and molecules. A function without an enabler is in neither, so a location or process
  that it also uses is deleted. Editing a unit has the same problem.
- At most 49 of the 6,000 production models have this shape. The count can include processes, so it may be lower.

**Fix:** check against all facts of the model.

### 3. A term with two parents in one unit is lost

Reproduced. `src/features/editing/services/draftServices.ts:58`

- The form shows a term under its first parent only. When a location is attached to both the process and the function,
  removing the process deletes the location too.
- None of the 41 vision models has this shape.

**Fix:** only delete a term when no remaining relation uses it.

### 4. Evidence entered on a molecule is silently dropped

Reproduced. `src/features/editing/components/TermRow.tsx:36`

The form shows evidence fields for the molecule itself. Validation and saving both ignore them.

**Fix:** hide the fields for the `chemical` slot.

### 5. Removing a term below a shared term does nothing

Reproduced. `src/features/editing/services/operations.ts:151`

When two units share a location, the form offers to remove the cell type below it. Nothing is sent, and the dialog closes
without an error.

**Fix:** disable the button there, or send the removal.

### 6. Changes made by others can be missed

- Reproduced: a change that arrives while the model is being read loses its "changed" mark
  (`src/features/gocam/slices/changesSlice.ts:16`).
- Read only: changes made while the socket is disconnected are never noticed
  (`src/features/gocam/services/noctuaSocket.ts:22`).

**Fix:** only clear marks that are older than the request, and mark or read the open models again after a reconnect.

## Breaks the page or the view

### 7. The relation dialog can crash the whole page

Reproduced. `src/features/editing/components/EditDialogs.tsx:44`, `src/features/editing/components/RelationDialog.tsx:51`

When one of its units disappears while the dialog is open, no model is left and `models[0]` is undefined. The app has no
error boundary.

**Fix:** return null when no model is left, and add an error boundary.

### 8. "Hide unconnected models" can leave a blank page

Reproduced. `src/features/gocam/components/ModelsPanel.tsx:79`

With the switch on, closing all but one model hides the last one. The switch is gone too, until another model is opened.

**Fix:** ignore the setting when only one model is open.

### 9. Highlighted and hidden models are remembered after they close

Reproduced. `src/features/gocam/components/ModelsPanel.tsx:96`

Only the Remove button of a row calls `forgetModel`. Opening a saved list keeps the old highlight, so every box is faded and
no row can turn it off. A hidden model is still hidden when it is opened again.

**Fix:** clear both whenever the open `ids` change.

### 10. In "Network", many selected relations don't look selected

Reproduced by comparing the IDs, not in the drawn graph. `src/features/pathway/graph/networkElements.ts:157`

- `selects` holds the ID of the first relation, and the page passes the ID of the joined one. With the 41 vision models this
  affects 139 of 216 relations.
- Near misses have the opposite problem: they look selected when only one of their two boxes is (`networkCanvas.ts:255`).

**Fix:** compare the joined `edge.uid`, and require both boxes for near misses.

### 11. The network layout differs every time

Read only. `src/features/pathway/graph/networkCanvas.ts:112`

The comment says that the same graph always looks the same. With `randomize: true`, fcose uses `Math.random`, which nothing
seeds.

**Fix:** give it fixed start positions, or correct the comment.

### 12. Some messages ask for a reload that the curator can't do

Read only. `src/features/editing/components/EditFrame.tsx:85`, `src/features/editing/hooks/useSave.ts:14`

- "Reload it before editing" appears in a dialog that covers the Reload button, so the curator has to cancel and loses the
  edit.
- After a failed undo the message also says to reload, but the button is only there for models that someone else changed.
- A model that failed to load has no button to try again (`src/features/gocam/components/ModelRow.tsx:51`).

**Fix:** put a Reload button in the dialog and on the row.

### 13. Joining molecules depends on the order of facts

Reproduced. `src/features/gocam/services/joinServices.ts:198`

Two identical molecules stayed separate when their cell type and anatomy came in a different order. None of the 41 vision
models has this.

**Fix:** sort `locations`, as is already done for `arrows`.

## Smaller risks

Read only, except where noted.

- **Several references:** editing evidence turns them into one value, `PMID:1,PMID:2` (reproduced). They are joined in
  `src/features/gocam/services/graphServices.ts:80`.
- **Duplicate relations:** the relation dialog doesn't check whether the relation already exists.
- **Term search:** it has no timeout, so it can wait forever (`src/features/search/services/jsonp.ts:7`).
- **Related models:** results stop at 100 per gene without saying so, and one failed request fails the whole search
  (`src/features/gocam/slices/relatedModelsApiSlice.ts:34`).
- **Login token:** links to the Visual Pathway Editor contain `barista_token`, so sharing a copied link shares the login
  (`src/features/pathway/components/BoxDetails.tsx:82`).
- **Build output:** a 1 MB `stats-treemap.html` ends up in the deployed folder (seen in the build, `vite.config.ts:47`).
- **Missing tests:** joining, drafts, save operations, validation and multiple edits have none. Bugs 1 to 5 and 13 are in
  or next to that code.

## Speed

No problem found. With the 41 vision models, the median times were:

| Step                                           | Time  |
| ---------------------------------------------- | ----- |
| Joining the models                             | 8 ms  |
| Chemical links                                 | 32 ms |
| Protein links                                  | 47 ms |
| Near misses                                    | 30 ms |
| Preview of an edit, worked out at every change | 11 ms |
