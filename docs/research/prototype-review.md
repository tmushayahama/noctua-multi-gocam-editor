# Review of the curator prototype

- Code: [`LucillePo/gocam-megaviewer`](https://github.com/LucillePo/gocam-megaviewer), commit `c5409ac`
- Live page: <https://lucillepo.github.io/gocam-megaviewer/viewer2.html>
- Rules and change log written by the curator: `ids.html` in the same repository

Line numbers below refer to `viewer2-build/scripts/build_app_html.py` unless another file is named.

![39 vision models in cell-type layout](img/prototype-39-models-by-cell-type.png)

_The 39-model vision list in cell-type layout: cones, rods and bipolar cells as boxes, joined
through the synapse._

## How it is built

- One HTML page of about 950 KB with Cytoscape, dagre and 41 models built in. No backend.
- A Python script fetches each model from Noctua's public read address, production first and the
  development server only if the model is not in production. A daily GitHub job does this at 05:00
  UTC and republishes if something changed.
- Joining, layout and checks all run in the browser, in about 1,500 lines of JavaScript inside a
  Python string.
- Models that are not built in are fetched when asked for. The public page is HTTPS and Noctua's
  server is HTTP, so browsers block the direct call. The page uses GO's published copy instead,
  which can be older. A Noctua workbench does not have this problem.
- It looks up GO parents in QuickGO and cell-type parents in OLS while drawing.

## What it does

| Feature                                         | Detail                                                                                             | Suggestion                                                |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Load models                                     | Paste IDs in any format, or a share link with `?ids=`                                              | Keep, and add search                                      |
| Join units                                      | Same enabler, MF, BP with its parents, CC with its parents. MF, BP and CC can each be switched off | Keep, change the default ([join-rules.md](join-rules.md)) |
| Strict mode                                     | Also needs the same inputs and the same downstream units                                           | Offer as an option                                        |
| Molecules                                       | Small molecules as their own nodes, one per unit, chemical and direction                           | Keep                                                      |
| Layout by flow                                  | Tries three dagre runs, keeps the one with fewest crossing arrows                                  | Keep the idea                                             |
| Layout by cell type                             | One box per cell type, ordered by who signals to whom, subtypes nested in parents                  | Keep; this is the "draw locations" request                |
| Units with no cell type                         | Orange dashed outline; can be dropped into a box, drawing only                                     | Keep                                                      |
| Checks                                          | Lists same-protein units that did not join, and why                                                | Keep, high value                                          |
| Colors                                          | Grey, shared or single, by model, or picked by hand                                                | Keep the first three; hand-picked is optional             |
| Select and move several                         | Shift-click or drag a rectangle                                                                    | Already in the Visual Pathway Editor                      |
| Search, shared-only filter, highlight one model | Fades everything else                                                                              | Keep                                                      |
| Save layout                                     | Copy and paste a block of text                                                                     | Replace with a proper save                                |
| PNG export                                      | Up to 8,000 pixels                                                                                 | Keep                                                      |

## Rules the curator settled

These took weeks of trial on real models and are the hardest part to recreate. They should go into
the spec as they are, unless curators change them. Rule 4 has been changed.

1. **Same BP means the same term and the same parents above it.** A calcium response that is part of
   visual perception does not join one that is part of photoresponse recovery. The same goes for CC.
2. **Units in different cell types never join** in cell-type layout.
3. **A cell that is part of another cell is one combined type.** "ON-bipolar cell" part of "cone
   retinal bipolar cell" gets its own box, separate from rod bipolar cells.
4. **Extracellular molecules do not join across models.** Glutamate released at one synapse is not
   the glutamate received at another. Exception: they join when both models share the unit the
   molecule acts on and there is exactly one match. **No longer followed:** other curators said on
   24 December 2026 that they do join, because a GO-CAM describes pools of molecules. This rule was
   added to the prototype on 26 November 2026 (`ids.html`).
5. **Isoforms are not folded together.** `Q14028` and `Q14028-1` stay separate and are reported.
6. **Molecules inside the cell go on the opposite side** of a unit from those outside it.
7. **Production first,** and development models are labeled.

## Problems to avoid when rebuilding

**Affects what curators see today**

- **Complex components are missing.** The models use `has active component` (RO:0019005) 53 times,
  across 25 complexes. The prototype only reads `has part` (line 1021, and `build_app.py`), so the
  components never appear and the "complex composition differs" check can never fire on these
  models. No wrong join results today, only because cell type keeps the complexes apart.
- **Shared units show one model's details.** Protein inputs and outputs come from whichever model
  loaded first (lines 453–459). In the 39-model list, 5 of 29 merged units have different protein
  inputs or outputs between their models, and the panel shows only the first.
- **No evidence anywhere.** 1,401 of 1,473 statements in these models have evidence. None is shown,
  and nothing says that joined units may rest on different papers.
- **No link to the model in Noctua,** so a curator who spots a mistake has to find it by hand.
- **"Remembered in this browser" is not true.** The layout is saved to the browser but never read
  back (`loadLayout`, line 566, is never called).
- **Text is too small once the whole graph is in view.** At 16 models the labels are already
  unreadable in a 1600 × 900 window. Showing less detail when zoomed out would fix it; `gocam-mega-editor` has a version
  of this.

**Can go wrong later**

- **A failed lookup changes the graph silently.** If QuickGO or OLS does not answer, the empty
  result is kept (lines 237 and 1087). Extracellular and subtype rules then behave differently with
  no message.
- **Unknown relations are dropped** for models fetched in the browser (line 1028). This has already
  happened: the 2 December fix was for indirect regulation arrows that were not drawn. Unknown
  relations should be drawn plainly and labeled.
- **Two different relations between the same units become one arrow** if they share a color, and only
  the first label is kept (line 475). No case in the current models.
- **Only the first BP and first CC of a unit are used** (lines 1024–1025). No case in the current
  models.
- **Model titles go into the page unescaped** (line 406). React avoids this by default.
- **Undo is partial.** It covers colors and positions, not box placement, box size or join settings.
- **Share links leave out the join settings,** so the other person can see a different graph.

## Size

Counts with the prototype's default rule:

| List       | Models | Units before | Units after | Shared by 2+ models | Shown with molecules  |
| ---------- | ------ | ------------ | ----------- | ------------------- | --------------------- |
| Rod        | 7      | 25           | 16          | 5                   |                       |
| Cone       | 9      | 32           | 19          | 7                   |                       |
| Rod + cone | 16     | 57           | 35          | 12                  | 57 nodes, 59 arrows   |
| Vision     | 39     | 150          | 74          | 27                  | 108 nodes, 118 arrows |

40 of the 41 built-in models are in production state. The checks list 7 items for the 16-model list
and 38 for the 39-model list, so the list needs grouping or filtering.

These model lists are a ready-made test set: the rebuilt viewer should give the same joins, or a
difference we can explain.
