# Research: viewing and editing many GO-CAMs together

Written 2026-12-22, before any viewer code exists. It covers what the existing prototypes do, what
is worth taking from each, and what has to be decided before building.

- [prototype-review.md](prototype-review.md) — the curator prototype this project starts from
- [other-prototypes.md](other-prototypes.md) — `gocam-mega-editor`, PomBase, AmiGO 3, and our own tools
- [join-rules.md](join-rules.md) — how models get joined, measured on 41 real models
- [editing.md](editing.md) — what Noctua allows for single and multiple edits
- [collator-specs.md](collator-specs.md) — the GO-CAM Collator specs: what they decide, what their
  prototype showed, and what is left to build
- [canvas-trial.md](canvas-trial.md) — 39 models drawn in JointJS: speed, and which version to use

## What this project is

A Noctua workbench where a curator loads a list of GO-CAM models and sees them as one network.
Activity units that appear in several models are drawn once, so the places where models connect
become visible. It should also support editing: single activity units as today, and one
change applied to many selected units.

The starting point is a working curator prototype, [`LucillePo/gocam-megaviewer`](https://github.com/LucillePo/gocam-megaviewer).
It is view-only. Its real value is the set of joining and layout rules, which were tuned over
several weeks on 41 models, mostly about vision. It is built as one generated HTML page, so
this project rewrites it on the Noctua stack rather than porting it.

## Main findings

1. **It is an editor as well as a viewer** (decided 2026-12-22). The scaffold first described a
   viewer only. Even if editing ships later, every box and arrow must keep track of the model it came
   from, starting with the first version.

2. **Joining on enabler + MF + BP alone merges things that are biologically different.** On the 16
   rod and cone models it gives 16 shared units, and 6 of them mix rod and cone cells. Two of those
   6 are different protein complexes that share a GO complex term: the rod CNG channel is
   CNGA1/CNGB1 and the cone one is CNGA3/CNGB3. Adding cell type and complex components to the rule
   fixes this. See [join-rules.md](join-rules.md). The rule decided since is enabler + MF, with the
   rest as options.

3. **Quality control may be the most useful feature for curators.** The prototype lists units with
   the same gene product that did not join, and says why. The curator's change log records a wrong
   process term on PDE6C ("no-go decay") that was corrected, after which the unit joined across all
   6 cone models and the warning went away. None of the other prototypes reviewed explains
   non-joins this way.

4. **Editing many models at once has been done before, in the Annotation Review Tool.** Noctua
   accepts one model per request, so a change across 8 models is 8 saves. The old tool handled this
   by sending all edits without saving, showing the differences, then saving or discarding. It
   worked, and has since been retired. Use that flow, with better failure messages. See
   [editing.md](editing.md).

5. **None of the newer prototypes I could review saves edits to Noctua.** `gocam-mega-editor`
   edits, but saves only to local files so far. PomBase, AmiGO 3 and the curator prototype are view-only.

6. **Each reference is good for a different part.** Joining, layout and checks: the curator prototype.
   Finding related models and tracking which model a unit came from: `gocam-mega-editor`. Multiple edits:
   the Annotation Review Tool. Editing forms: the Visual Pathway Editor. Saving here must
   keep the cell type when a CC changes, since 163 of the 165 test units have one. See
   [other-prototypes.md](other-prototypes.md).

## Suggested scope

| Step                    | What the curator gets                                                                                                                                             |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Load and view        | Paste model IDs, open a share link, or search. Joined graph, join options, color by model, details with evidence, link to each model in the Visual Pathway Editor |
| 2. Locations and checks | Cell-type boxes, then organelle boxes inside them. The "why didn't these join?" list                                                                              |
| 3. Single edits         | Edit one unit in one named model, using the Visual Pathway Editor's forms                                                                                         |
| 4. Multiple edits       | Select units, change BP, CC, cell or anatomy, preview per model, save, result per model                                                                           |

Steps 1 and 2 match what curators already use, so they can be tested against the prototype on the
same model lists. Step 4 depended on answers from curators, which are below.

## Decisions

These were open when this was written. All have been decided since.

| Question                                               | Answer                                                                                             |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| Is editing in the first release?                       | Yes                                                                                                |
| Default join rule                                      | Enabler + MF, from the [Collator specs](collator-specs.md). BP, CC, cell type and more are options |
| Name                                                   | `noctua-multi-gocam-editor`                                                                        |
| How many models at once?                               | Tens, about 40                                                                                     |
| Editing a unit shared by 8 models: do all 8 change?    | Only the ones the curator ticks                                                                    |
| When a BP or CC changes, what happens to its evidence? | The curator is asked each time                                                                     |
| Does dragging a unit into a cell box edit the model?   | No, it changes only the drawing                                                                    |
| Production and development models in the same picture? | Yes, each with its state, from the Noctua the app runs in                                          |

What is still open is at the end of [collator-specs.md](collator-specs.md).

## Not covered

- PomBase and AmiGO 3 were reviewed from their code, documentation and issue trackers, not by using
  the live sites.
- Nothing was tested against a live Minerva. The editing findings come from reading its code.
