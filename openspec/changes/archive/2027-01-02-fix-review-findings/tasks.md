## 1. Saving

- [x] 1.1 Only delete terms that nothing else uses, and keep those that can't be read
- [x] 1.2 No evidence fields for a molecule, and no removing below a shared term
- [x] 1.3 Keep several references apart, and refuse a relation that is there already

## 2. Changes by others

- [x] 2.1 Notice changes during a reload, during a save and after a lost connection
- [x] 2.2 Reload in the dialogs, and "Try again" for a model that didn't load

## 3. The page

- [x] 3.1 Close a relation dialog that has lost its model, and show a page with a reload button for any other error
- [x] 3.2 Forget hidden and highlighted models when they close, and always draw a single model
- [x] 3.3 "Network": the same layout every time, and show what is selected
- [x] 3.4 Partial results in "Find related models", and a time limit for the term search
- [x] 3.5 Keep the build report out of the deployed folder

## 4. Checks

- [x] 4.1 Unit tests for what is deleted, for joining molecules and for missed changes, as the review asks
- [x] 4.2 Type-check, lint, unit tests, a build and the browser checks. In the browser: change a unit while the same model
      is changed in the Visual Pathway Editor, click **Reload** in the dialog, and see that what was entered is still there
