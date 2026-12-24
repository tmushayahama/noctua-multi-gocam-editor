# The GO-CAM Collator specs

The Collator specs (draft, 23 December 2026) describe the same tool as this one, read-only at first.
**Their decisions are followed here, with one exception: this app keeps editing.** This page records
what they decide, what their prototype does, and what is left to build. The work itself is listed in
[../issues.md](../issues.md).

The specs are a draft and are not in this repository. They came as:

| Part           | What it is                                                                             |
| -------------- | -------------------------------------------------------------------------------------- |
| Spec and tasks | Decisions, open questions and a to-do list for "the Noctua developer"                  |
| Prior art      | Notes on the curator prototype, PomBase and `gocam-mega-editor`, all reviewed here too |
| Mockup         | A picture of the full design. Its insulin and AKT1 models are invented                 |
| Prototype      | One page with three real models built in. Reviewed by reading and running it           |
| Example models | Those three models, about rod cells, exported from noctua-dev                          |

They say _bridge_, _merge_ and _near-miss_ for what is called a _shared box_, _join_ and _check_ here.

## Decisions, and where the app stands

| Decision                                                                         | Here                                                              |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Units are the same when enabler and function are                                 | Done, as the default. Process alone can also be chosen            |
| Terms must match exactly. Broader and narrower terms come later                  | Done                                                              |
| Process, location and cell type can be required too                              | Done                                                              |
| So can anatomy, happens during, inputs, outputs, and the same neighboring units  | Done. For neighbors, the units downstream                         |
| All copies of a unit in one model go in the shared box. "May be revisited"       | Done. Each copy can be edited on its own                          |
| A chemical links two models: output of one, input of the other, same location    | Not yet                                                           |
| Common chemicals such as water and ATP make no links                             | Not yet                                                           |
| One host species per set. Orthologs never join                                   | Done. A set of several species is allowed, with a notice          |
| A pathogen model links to a host model where its protein is an input             | Not yet: there is no example                                      |
| Development, review and production models, each with a badge                     | Done                                                              |
| Everything is shown at first, with options to hide units and models with no link | "Shared only" hides units. Models can't be hidden without closing |
| A Noctua workbench that reads from the Noctua it runs in                         | Done                                                              |
| Read-only first, editing later                                                   | **Editing stays.** It needs a login; viewing does not             |

Two questions the specs leave open are already solved here. Several models are opened through the `ids`
parameter in the address. They are chosen by pasting IDs, with "Find related models", or with "Open
together" on the landing page, which is built but not merged.

### Species

Genes of two species have different IDs and never join. A complex is a GO term that all species share, so
for those the species of the model is compared. Nearly every model states it: of 1,500 models from Noctua,
1,483 have one species, 13 none and 4 two.

### Copies of a unit and editing

Two of the 41 vision models have GNB5 twice, and it is common elsewhere: 324 of 2,500 models from Noctua
have the same enabler and function more than once, some of them 11 times. This decision changes editing,
because a model and a box no longer name one unit. Each copy has its own buttons, and the dialogs say or
ask which copy is meant.

## What the prototype showed

Run on 23 December with its three models, 12 units in all:

| Rule                                                                           | Boxes | Shared | Chemical links |
| ------------------------------------------------------------------------------ | ----- | ------ | -------------- |
| Enabler + function                                                             | 10    | 2      | 1              |
| … + location, which is how it opens                                            | 10    | 2      | 1              |
| … + process, location, happens during, inputs and outputs, called PomBase-like | 11    | 1      | 1              |

The shared units are RHO and the CNG channel complex. This app draws the same 10 boxes and 2 shared ones.
Only outputs differ: the prototype also compares where a chemical is, and this app does not. That is why
PomBase-like gives 11 boxes there and 10 here.

**Worth taking**

- **A box per model with the shared units between them.** The clearest view of how a few models connect.
  Models stand side by side, the most connected one in the middle. It opens on that one at a readable
  size, not on the whole set.
- **What each option would do,** as a number next to it before it is ticked.
- **One column per model in the details,** with a mark on each row that differs: red when it keeps units
  apart, grey when the rule ignores it.
- **A near-miss for chemicals:** made in one model and used in another, with the location missing on one
  side. It finds cGMP, a likely gap in the annotation.
- **A table of the shared units** to download.

**To avoid, or to know about**

- The spec says the default is enabler + function. The prototype opens with location ticked as well. This
  app follows the spec.
- The three models can't show whether a rule is good. Six of the eight options leave the 2 shared units
  as they are.
- The text is already hard to read with three models in view. About 40 are planned here.
- Not in the prototype: adding models, share links, host and pathogen links, "treat as same", splitting a
  shared box, SVG, the merged file, and any editing.

### Chemical links depend on one word

The spec says output to _input_. The prototype also counts a chemical that activates or inhibits a unit,
and that changes the answer:

| Models        | Inputs only                                 | With activators and inhibitors                                |
| ------------- | ------------------------------------------- | ------------------------------------------------------------- |
| Three example | None                                        | Calcium in the cytosol                                        |
| 41 vision     | Calcium in the cytosol and outside the cell | Also cGMP in the cytosol, and glutamate in the synaptic cleft |

**Best guess for now: they count,** as in the prototype. Curators have not confirmed it.

The last link in the table goes against a rule from the curator prototype: glutamate released at one synapse is not the
glutamate received at another (rule 4 in [prototype-review.md](prototype-review.md)). The specs don't
mention it.

The prototype ignores 16 IDs: water, H⁺, ATP, ADP, phosphate, diphosphate, NAD(H), NADP(H), CO₂ and O₂. Its
code calls the list provisional.

    CHEBI:15377 CHEBI:15378 CHEBI:30616 CHEBI:15422 CHEBI:456216 CHEBI:16761 CHEBI:43474 CHEBI:18367
    CHEBI:33019 CHEBI:29888 CHEBI:57540 CHEBI:57945 CHEBI:58349 CHEBI:57783 CHEBI:16526 CHEBI:15379

Calcium is not in it, which is right for these models. The list in `gocam-mega-editor` does have calcium.

## What editing adds

- **"Treat as same (this view only)" must not look like a save.** Next to it belongs the real fix, **Change
  a term** for those units.
- **Links the app works out are not in any model.** Chemical and pathogen links can't be edited or
  deleted, so they must look different from relations.
- **Units joined on function can have different processes.** Changing "Process" for such a box replaces all
  of them. The preview shows the old and new term of every unit, and models can be unticked.
- **The merged file is for reading only** and must not be offered as something to load into Noctua.

## Still open

To ask curators. Until they answer, the guess is what gets built.

| Question                                                                                 | Guess                                                                       |
| ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Does a chemical that activates or inhibits a unit count as used by it?                   | Yes                                                                         |
| Can chemicals outside the cell link models, such as glutamate in the synaptic cleft?     | No, following the earlier curator rule                                      |
| Must two complexes have the same parts, or only the same complex term?                   | Only the term, with a mark when parts differ                                |
| Which common chemicals never link models?                                                | The 16 IDs above                                                            |
| With "Same inputs" or "Same outputs", must the chemical also be in the same place?       | No, only the same chemical, since the spec asks for the place only in links |
| Does a protein active in one model and an input in another link them within one species? | No, only host and pathogen. It would link 20 proteins in the vision models  |

## Models to check against

The tasks ask curators for three to five sets with known answers: a signaling hub, a metabolic set, a host
and a pathogen, and a model with a unit twice. Only the rod cell set exists so far. For the last kind, use
`6ab067da00008260` or `6aff774700002117`, which have GNB5 twice.
