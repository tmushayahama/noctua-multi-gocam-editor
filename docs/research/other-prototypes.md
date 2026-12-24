# Other prototypes and tools

The GO-CAM Collator has its own page, [collator-specs.md](collator-specs.md).

## At a glance

|                        | Curator prototype            | gocam-mega-editor                                     | PomBase                                | AmiGO 3                            | Visual Pathway Editor |
| ---------------------- | ---------------------------- | ----------------------------------------------------- | -------------------------------------- | ---------------------------------- | --------------------- |
| Where                  | `LucillePo/gocam-megaviewer` | `cmungall/gocam-mega-editor`                          | pombase.org/gocam                      | `geneontology/amigo3-prototype`    | our workbench         |
| Models at once         | A chosen list (39 used)      | A chosen model plus neighbors, or a network of models | All _S. pombe_ models, or a chosen few | All (2,036), or up to 12 in detail | One                   |
| Shared units           | Drawn once                   | Kept separate, linked                                 | Drawn once                             | Kept separate, linked              | n/a                   |
| Find related models    | No                           | Yes, scored                                           | Yes, summary map                       | Yes, ranked                        | No                    |
| Location boxes         | Cell type                    | No                                                    | One box per model                      | One box per model                  | No                    |
| Explains missing joins | Yes                          | No                                                    | Nightly log of lost joins              | No                                 | n/a                   |
| Edits                  | No                           | Yes, saved to local files only                        | No                                     | No                                 | Yes, to Noctua        |
| Graph library          | Cytoscape                    | React Flow                                            | Cytoscape                              | Cytoscape                          | JointJS               |

## gocam-mega-editor

[`cmungall/gocam-mega-editor`](https://github.com/cmungall/gocam-mega-editor), commit `5e66c01` (June 2026). React front end with a
Python server built on `gocam-py`. Reviewed from its code, not by running it.

**In short:** a good reference for how a multi-model editor should be organized. Its
saving is a prototype, so the write path here needs its own design.

**How it works.** It has two levels. The outer one shows each model as a box, grouped by species,
with lines between related models. The inner one shows the activity units of one model, and
neighboring models can be brought in beside it.

It does not join units. It links models by six criteria, each with a score:

| Criterion                                           | Score |
| --------------------------------------------------- | ----- |
| Same gene, MF, BP and CC                            | 80    |
| Last unit of one model is the first unit of another | 70    |
| Output chemical of one is the input of another      | 60    |
| Same gene and MF                                    | 35    |
| Same chemical, any role                             | 20    |
| Same gene                                           | 10    |

Both models must be the same species. Sixteen common chemicals such as water and ATP are ignored.
The ignored list includes calcium, which is a real signal in the vision models, so it cannot be
copied as it is.

**Editing.** Change the gene product, MF, BP, CC and evidence of one unit, and add or remove causal
arrows. Edits go to local files. The code says saving to Minerva is "not yet implemented".

Compared with what this project needs:

| Needed                      | In this editor                     |
| --------------------------- | ---------------------------------- |
| Change an activity unit     | Yes, one at a time                 |
| Add or delete a unit        | No                                 |
| Select several and edit all | No, there is no multiple selection |
| Change cell type or anatomy | No, only the CC term               |
| Draw locations              | No                                 |
| Join shared units           | No, it links them instead          |

**Worth taking**

- **Every unit remembers its model.** Units from all loaded models sit in one lookup, each with the
  model it came from (`GraphView.tsx`, `activityEntries`). Every edit is sent to that model.
- **Only the edited model reloads.** This is the fix the Visual Pathway Editor's save needs before it
  can work with many models.
- **Causal arrows only within one model.** Drawing one between two models does nothing. The rule is
  right, since a GO-CAM relation belongs to one model, but the app should say why.
- **Loaded models are in the web address,** so the view can be shared.
- **Finding neighbors.** Start from one model, see related ones with the reason, and add them. This
  is a good answer to how models get selected.
- **Changes as records.** Each edit is stored with its before, after and reverse. That gives undo, a
  history, and a way to review a group of changes. Its design note
  (`docs/todos/change-model.md`) is directly relevant to multiple edits.
- **More detail as you click or zoom in.**

**Needs different handling here**

Checked against the 41 vision and signaling models (165 units):

- **Changing a CC drops the cell type.** The save builds a new CC from the term and evidence only
  (`service.py`, `update_activity`). 163 of 165 units have a cell or anatomy attached there. Undo
  puts the old CC back, but not the cell type.
- **Changing a BP drops its parent process,** in the same way. 143 of 165 units have one.
- **Changing evidence overwrites all four fields.** One list is saved to the gene product, MF, BP and
  CC together. In 120 of 165 units those fields have different evidence today.
- **Complexes become plain gene products** when the gene product field is edited.

## PomBase

In public use, and the most experienced with joining. The join code is `pombase/pombase-gocam`,
file `src/overlaps.rs`.

**Views**

- **Summary map**: one node per pathway, with lines where pathways connect. Select several and click
  "View joined models".
- **Mega model**: every unit of every model, with a box around each model. Chemicals and target
  genes are hidden at first and can be switched on.
- **Gene list tools**: paste genes and see where they fall in the network.
- **Joining activities**: a page listing every unit that connects two models.

**Join rule.** Stricter than the others. Same MF, enabler, BP and CC, with BP and CC both filled in.
The inputs must all match, or the outputs must all match. The unit must also connect the models in a
clear direction, for example the end of one and the start of another. Complexes are compared by ID
only, and their gene lists are combined. "Happens during" must match too. A unit that a model has twice is
left out, and each shared unit gets one of its models as its home.

**Lessons from their issue tracker**

- Showing all models without joining "doesn't work very well at all"
  ([pombase-chado#1265](https://github.com/pombase/pombase-chado/issues/1265)).
- Curators ask "why didn't these join?" again and again. Fixing one join often broke another, so
  they now log lost joins every night
  ([pombase-gocam#143](https://github.com/pombase/pombase-gocam/issues/143)).
- The mega model showed 52 pathways and the summary map 75, because the first drew only the largest
  connected group ([website#2537](https://github.com/pombase/website/issues/2537)). Always show, or
  at least count, what is left out.
- Joining on chemicals alone makes too many connections. They limit it to output of one and input of
  another, with a known location
  ([pombase-gocam#107](https://github.com/pombase/pombase-gocam/issues/107)).
- Long model titles overlap ([pombase-gocam#82](https://github.com/pombase/pombase-gocam/issues/82)),
  and pathways drawn upside down bother biologists
  ([pombase-gocam#79](https://github.com/pombase/pombase-gocam/issues/79)).
- Search should list every match, not only the first
  ([pombase-gocam#108](https://github.com/pombase/pombase-gocam/issues/108)).

## AmiGO 3 prototype

Very close to this project. See `docs/megamodels.md` in
`geneontology/amigo3-prototype`. It builds on the six criteria from
`gocam-mega-editor`.

- Shows all 2,036 models as a network, with 25,061 links under its default settings.
- A detailed view for up to 12 models and 500 units, opened from a model's page.
- Never joins units, because a match is "not proof of identity". Curated relations are solid lines
  and computed links are dashed.
- Chemical links need the same location by default.

**Worth taking:** the solid and dashed line distinction, and always being able to see why two things
are linked. If AmiGO 3 becomes the public place to browse everything, this workbench can focus on
the curator's working list.

## Noctua tools

**Visual Pathway Editor.** The scaffold already follows its stack. It has most of the editing pieces:

- Forms for activity units, evidence and causal relations
- Rectangle and shift-click selection, select by kind, find in model, up- and downstream selection
- Copy and paste between models
- A warning when someone else changes the open model
- The code that turns edits into Minerva requests

It was written for one open model, so its state and reloading need rework (see
[editing.md](editing.md)).

**Landing page.** Already searches models by title, gene, term, group, contributor, state and date.
Its results table has no way to tick several rows. Adding that, with "Open together", would be the
most natural way for curators to pick models.

**Annotation Review Tool (ART).** Bulk find and replace across a basket of models, in the old Angular
landing page. It has no graph, but it is the only tool here that edited many models in Noctua. See
[editing.md](editing.md).

**Web components (`go-gocam-viewer`).** Shows a single model and is used by the Alliance preview.
Not a base for this project.

## Graph library

The scaffold has JointJS and dagre installed. Three of the four multi-model tools reviewed use
Cytoscape.

- **JointJS** lets us reuse the Visual Pathway Editor's shapes, selection and canvas code. It draws
  every node as page elements, so very large graphs will be slow.
- **Cytoscape** has nested boxes built in, and AmiGO 3 uses it to show about 2,000 models. The editing
  interactions would have to be written again.

If the target is tens of models with editing, JointJS is the better fit. If it is a whole species,
view-only, Cytoscape is. Before committing, try the 39-model vision list in JointJS with nested cell
boxes, since boxes are what the Visual Pathway Editor has never needed.
