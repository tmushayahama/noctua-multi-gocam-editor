# The GO-CAM Collator specs, compared with what is built

The Collator specs (draft, 23 December 2026) describe the same tool as this one: a spec, a task list,
a mockup, a working prototype and three example models. This page compares them with
this app as of the `join-rule` branch and lists what would have to change. Nothing here is decided unless it says so.

The biggest difference in aim: the Collator is read-only first, with editing "later". **This app keeps
editing** (decided). Most of the specs can be added without touching it; the exceptions are below.

## Where the two disagree

| Topic                       | Collator specs                                                        | Here                                                           |
| --------------------------- | --------------------------------------------------------------------- | -------------------------------------------------------------- |
| What makes units the same   | Enabler + function, always. Process is optional                       | Enabler + process by default; function, or both, can be chosen |
| Same unit twice in a model  | All copies go in the shared box, marked "×2"                          | Never in one box                                               |
| Same chemical in two models | One circle when one model makes it and another uses it, same location | Separate, or joined inside the cell only when the arrows match |
| Synaptic cleft              | Not mentioned, so glutamate would join                                | Molecules outside the cell stay separate                       |
| Main layout                 | One box per model, shared units between them                          | One flow, or a box per cell type                               |
| Size                        | Examples of 3 models, no limit given                                  | About 40 models                                                |
| Words                       | Bridge, merge, near-miss                                              | Shared box, join, check                                        |

### The match

On the 41 vision models the choice changes little: 66 boxes for enabler + process, 64 for enabler +
function. With "Same cell type" on, both give 90. The boxes that do differ:

- **Enabler + process joins, enabler + function does not:** GRK1, as "G protein-coupled receptor kinase
  activity" in three models and "rhodopsin kinase activity" in one.
- **Enabler + function joins, enabler + process does not:** RGS9BP, the G-protein beta/gamma complex and
  the SNARE complex, each in two different processes.

The three example models give the same two shared boxes with either rule, so they can't settle it. A
metabolic set and a signaling hub could.

### The same unit twice in one model

It happens in 2 of the 41 models, both with GNB5. Putting both copies in one box is where the specs and
editing collide: **Edit** and **Delete** are offered per model, and "8 models" counts units. If curators
want the copies together, the details must list each copy with its own buttons. Keeping them apart and
marking them needs no change to editing.

## What is missing here

In the order I would build them:

1. **Species.** The app does not read a model's species. Genes of two species have different IDs and
   never join, but a complex is a GO term that all species share, so a human and a mouse complex would
   be drawn as one box. The specs allow one host species per set. Every vision model states its species.
2. **A box per model**, as a third layout. The cell type layout already draws boxes in boxes. It suits a
   few models; with 40, the shared units have no clear place between them.
3. **Chemicals passed from one model to another**, leaving out common ones such as water and ATP. The
   vision models have 4: calcium in the cytosol and outside the cell, cGMP in the cytosol, and glutamate
   in the synaptic cleft. The specs don't yet say where the list of common chemicals comes from.
4. **More to match on:** anatomy, happens during, inputs and outputs separately, and the same units
   downstream. "Happens during" also needs a fix: a phase is a process in GO, so it counts as one of the
   unit's processes now.
5. **What each option costs**, as the number of shared boxes before it is ticked, and presets.
6. **Near-misses on the graph** as dashed lines, and "treat as same (this view only)". The checks already
   list them.
7. **Small things:** hiding a model without closing it, hiding models with nothing shared, SVG, and a
   table of the shared boxes.
8. **Host and pathogen links.** There is no example set yet.

## What the specs leave open and this app answers

- **Several model IDs for one workbench:** the `ids` parameter in the address.
- **Choosing the models:** pasting IDs, "Find related models", and "Open together" on the landing page.
- **Logging in to read development models:** the app reads every model without it.
- **Models from Noctua itself, not the public GO API:** yes, from the server it runs on.

## What editing adds to the specs

- **"Treat as same" must not look like a save.** On a page that also edits, it needs wording that says
  only the drawing changes. Next to it belongs the real fix: **Change a term** for those units.
- **Links between models are not in any model.** Chemical and host–pathogen links are worked out by the
  app, so they can't be edited or deleted and should look different from arrows.
- **The view and edit switch** in the mockup could be real here. Today the edit buttons show to anyone
  who is logged in.
- **A merged model file is for reading only.** It must not be offered as something to load into Noctua.

## Questions for the curators

1. Enabler + function or enabler + process, and is there a set where it clearly matters?
2. Two copies of a unit in one model: one box, or two that are marked?
3. Should glutamate in the synaptic cleft join two models?
4. How many models will a set have: a handful, or up to 40?
5. Which name and words: Collator, bridge and merge, or Multi GO-CAM Editor, shared box and join?
