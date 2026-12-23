# Tasks

## 1. Saving

- [x] 1.1 Save a list of steps to one model, put the answer in the cache, and reset on failure
- [x] 1.2 Turn a changed unit, relation or deletion into steps, sending only differences
- [x] 1.3 Check required terms, evidence and references

## 2. Units and relations

- [x] 2.1 Term search with obsolete terms disabled
- [x] 2.2 Dialogs to add, edit and delete a unit or molecule, with the effect on the joined graph
- [x] 2.3 Arrow selection and details, and dialogs to add, edit and delete a relation
- [x] 2.4 Warning for another group's model

## 3. Multiple edits

- [x] 3.1 Plan a change for each unit, with the reason for those that are skipped
- [x] 3.2 Dialog with models to tick, preview, evidence, result per model and **Retry failed**

## 4. Other people's changes

- [x] 4.1 Notice and **Reload** for models changed elsewhere, and no saving until then
- [x] 4.2 Keep positions, zoom and selection when a model changes

## 5. Related models

- [x] 5.1 **Find related models** with the gene products in common

## 6. Dependencies

- [x] 6.1 Upgrade `jsdom` and `@fission-ai/openspec`, so `npm audit` reports nothing

## 7. Checks

- [x] 7.1 Type-check, lint, unit tests, e2e and production build
- [x] 7.2 Against a local Noctua, click a box shared by 3 models, **Edit** the second, change its process
      and save: only that model changes and nothing on the canvas moves
- [x] 7.3 Make Noctua refuse a save: the dialog shows why, and the model is as before
- [x] 7.4 **Change a term** for a box in 3 models with one refused: two are saved, and **Retry failed**
      saves the third
- [x] 7.5 Change an open model from outside the page: the notice appears, and **Reload** keeps the boxes
      in place
