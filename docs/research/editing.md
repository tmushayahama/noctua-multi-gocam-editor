# Editing several models

What is wanted:

- **Simple edits**, as now: add, change or delete an activity unit
- **Multiple edits**: select several boxes and add or change a BP, CC, cell or anatomy on all of them

The findings about Minerva come from reading its code ([`geneontology/minerva`](https://github.com/geneontology/minerva),
branch `dev`, `640f93b`). None was tested on a running server.

## What Noctua allows

**One model per save.** A batch that names a second model is refused with "Using multiple modelIds in
one batch call is not supported" (`OperationsImpl.java`, `checkModelId`). Editing units from 8 models
means 8 requests.

**Editing and saving are separate steps.** An edit changes the model in the server's memory. A
separate `store` request makes it permanent, and a `reset` request throws away everything not stored.
This is what makes multi-model editing workable; the Annotation Review Tool below was built on it.

**A failed batch may leave changes behind.** When one request in a batch fails, Minerva returns an
error but does not reverse the requests before it (`JsonOrJsonpBatchHandler.java`, `m3Batch`). They
are not stored, but they stay in memory, so the app should offer to reset that model. Test this on the
development server first.

**The server has undo, and none of the tools reviewed uses it.** Minerva supports `undo`, `redo` and
`get-undo-redo` for each model, and one undo reverses one batch. It takes the latest change to the
model, whoever made it, so it could reverse a colleague's work. Check the list first.

**Large batches are slow.** The Visual Pathway Editor limits copy and delete to 13 units for this
reason. Multiple edits need a similar limit per model.

## Done before: the Annotation Review Tool

The old Angular landing page had an Annotation Review Tool (ART) that made bulk changes across
models. This is the best reference for multiple edits, because it worked against Noctua itself.

Where to find it:

- [`geneontology/noctua-landing-page`](https://github.com/geneontology/noctua-landing-page), commit
  `7b421e2`, the last before the Angular app was removed
- Main files: `noctua-review-search.service.ts`, `review-form.component.ts`, `cam.service.ts` and
  `bbop-graph.service.ts` (`bulkEditActivity`, `storeCam`, `resetModel`)

It was added in March 2021 and retired in June 2025.

**How it worked**

1. Add models to a basket, which the browser remembers.
2. Find a term, gene product or reference across all of them, and step through the matches.
3. Replace one, or replace all after a confirmation: "Replace 12 occurrences across 5 model(s)".
4. Each model gets one batch, **without saving**.
5. The app asks the server for the stored and the current version of each model
   (`/search/stored?id=`), and shows the old term next to the new one.
6. Submit or discard, for one model or for all.

**Why this is better than saving straight away.** If an edit is refused in one model, nothing is
permanent yet in any of them, so all can be reset. Saving is still one request per model and could
still fail part way, but by then every edit has been accepted.

**Take**

- The basket, the edit-review-save order, and discard for one model or all.
- The replacement method. It changes the term on the existing item, so a CC keeps its cell type and a
  BP keeps its parent process.
- The warning about unsaved changes when removing a model or leaving.

**Change**

- **Other people can affect unsaved edits.** They sit in the server's shared copy of the model. If
  someone else edits that model in the Visual Pathway Editor, which saves after each edit, the unsaved
  bulk changes are saved too. A reset also discards their unsaved work. Keep the time between edit and
  save short, and check each model for unsaved changes before starting.
- **Preview before sending.** ART sent the edit first and reviewed after. Working out the preview in
  the browser and sending only when the curator confirms makes that shared time much shorter.
- **Report failures.** ART showed "Changes successfully saved." whether the save worked, failed, or
  was a reset (`reloadCams`). Show a result for each model.
- **Limit how many run at once.** ART saved every model at the same time.
- **Add, not only replace.** ART could swap a term but not add a missing BP or CC, which is
  wanted here. It also selected by term; this app selects by box on the graph. Both are useful.

The Standard Annotations editor already has the React version of the save and discard part: a "Not
Saved" bar with **Reset** and **Save** (`NotSavedBar.tsx`, and the `resetGraphModel` call in
`camApiSlice.ts`). It also has a bulk delete with a limit of 13.

## The hard question: what does editing a joined unit mean?

A joined unit is one box on screen but several units in several models. If a curator changes the BP on
a box shared by 8 models, there are three possibilities:

| Choice          | Good                                    | Bad                                                |
| --------------- | --------------------------------------- | -------------------------------------------------- |
| Change all 8    | Models stay consistent, box stays whole | Changes models the curator may not own             |
| Ask which one   | Safe and clear                          | The box splits, because its models no longer match |
| Tick the models | Covers both                             | One more step                                      |

Suggestion: tick the models, with all ticked for a multiple edit and one chosen for a simple edit.
Always show the model names. 40 of the 41 prototype models are in production state, so a careless
multiple edit reaches production data directly.

An edit can also change the picture. A new BP can split one box or join two. The preview should say
so, for example "This unit will no longer be shared with 3 models."

## Multiple edits, step by step

1. Select units by rectangle, shift-click, search result, or everything in a box.
2. Choose what to change: BP, CC, cell or anatomy.
3. Pick the new term and decide what happens to the evidence.
4. Preview, grouped by model: old term, new term, units affected, and anything skipped with the
   reason.
5. Check that no chosen model already has unsaved changes. The server reports this as `modified-p`.
6. Send the edits, one batch per model, without saving. If any is refused, reset them all and say
   which one and why.
7. Save, a few models at a time, with progress.
8. Result per model: saved, or failed with the reason. Offer to retry the failed ones.

Steps 1 to 4 happen in the browser. Steps 5 to 8 follow ART.

Details to settle:

- **Evidence.** The evidence on a BP supports that exact term. Keeping it for a new term could make a
  false claim. ART kept it without asking. Asking each time, with nothing preselected, is safest until
  curators decide.
- **Keep what is attached.** Changing a CC must keep its cell type and anatomy, and changing a BP must
  keep its parent process, unless the curator changes those too.
- **Evidence belongs to each field.** In 120 of the 165 test units, the gene product, MF, BP and CC
  do not all have the same evidence. One shared evidence list would overwrite it.
- **Add or replace.** "Add BP" to a unit that already has one is different from changing it. The
  models checked never have two.
- **Cell type hangs off the CC.** The chain is unit → occurs in CC → part of cell → part of anatomy.
  A unit with no CC cannot take a cell type directly. The preview should list these as skipped.
- **Drawing or editing?** Dropping a unit into a cell box looks like an edit. In the prototype it is
  only a drawing. If it ever edits, it should go through the same preview.

## Reusing the Visual Pathway Editor

| Piece                                                       | Reuse                                                                                                     |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Request builders (`activityOperations.ts`)                  | Yes. Each takes a model ID already                                                                        |
| Activity, evidence and relation forms                       | Mostly. They need to be told which model they are editing                                                 |
| Change notices from other users (`baristaSocketService.ts`) | Yes. It can already watch several models                                                                  |
| Open-model state (`camSlice.ts`)                            | No. It holds one model; this app needs a set                                                              |
| Reload after saving (`camApiSlice.ts`)                      | Change it. A save marks every loaded model as out of date, so with 39 models one edit would reload all 39 |

The joined graph should be worked out from the loaded models each time, never stored as its own
model. Every box, arrow and field then keeps the model and unit it came from, which editing needs.
That is worth building into step 1 even if editing comes later.
