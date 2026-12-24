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

| Decision                                                                         | Here                                                     |
| -------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Units are the same when enabler and function are                                 | Done, as the default. Process alone can also be chosen   |
| Terms must match exactly. Broader and narrower terms come later                  | Done                                                     |
| Process, location and cell type can be required too                              | Done                                                     |
| So can anatomy, happens during, inputs, outputs, and the same neighboring units  | Done. For neighbors, the units downstream                |
| All copies of a unit in one model go in the shared box. "May be revisited"       | Done. Each copy can be edited on its own                 |
| A chemical links two models: output of one, input of the other, same location    | Done. Used also means activating or inhibiting           |
| Common chemicals such as water and ATP make no links                             | Done, with the currency chemicals of the GO wiki         |
| One host species per set. Orthologs never join                                   | Done. A set of several species is allowed, with a notice |
| A pathogen model links to a host model where its protein is an input             | Not yet: the curators will make rules for it (#20)       |
| Development, review and production models, each with a badge                     | Done                                                     |
| Everything is shown at first, with options to hide units and models with no link | Done. A model can also be hidden by hand                 |
| A Noctua workbench that reads from the Noctua it runs in                         | Done                                                     |
| Read-only first, editing later                                                   | **Editing stays.** It needs a login; viewing does not    |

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

**They count.** The curators confirmed it on 24 December 2026.

The last link in the table went against a rule from the first curator prototype: glutamate released at one synapse is
not the glutamate received at another (rule 4 in [prototype-review.md](prototype-review.md)). The curators don't hold
to it. A GO-CAM describes pools of molecules, so what floats outside the cell is there for any receptor. Chemicals
outside the cell link models like others.

The prototype ignores 16 IDs: water, H⁺, ATP, ADP, phosphate, diphosphate, NAD(H), NADP(H), CO₂ and O₂. The app
ignores the [currency chemicals](https://wiki.geneontology.org/Currency_chemicals) of the GO wiki, which are those and
AMP, GMP, GDP, GTP, FAD, FADH₂ and coenzyme A. The wiki gives the form of each at pH 7.3. Models also use other forms,
and those are ignored too. All IDs are in `src/features/gocam/data/currencyChemicals.ts`.

Calcium is not on it, which is right for these models, and neither is sodium. The list in `gocam-mega-editor` does have calcium.

## What editing adds

- **"Treat as same (this view only)" must not look like a save.** Next to it belongs the real fix, **Change
  a term** for those units.
- **Links the app works out are not in any model.** Chemical and pathogen links can't be edited or
  deleted, so they must look different from relations.
- **Units joined on function can have different processes.** Changing "Process" for such a box replaces all
  of them. The preview shows the old and new term of every unit, and models can be unticked.
- **The merged file is for reading only** and must not be offered as something to load into Noctua. It is JSON
  with a form of its own, not the YAML of GO-CAM models the specs suggest, so it can't be taken for a model.

## What the curators answered

On 24 December 2026.

| Question                                                                                 | Answer                                                                                        | In the app                                          |
| ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| Does a chemical that activates or inhibits a unit count as used by it?                   | Yes                                                                                           | As it was                                           |
| Can chemicals outside the cell link models, such as glutamate in the synaptic cleft?     | Yes. A GO-CAM describes pools of molecules, not single ones                                   | Changed (#18)                                       |
| Must two complexes have the same parts, or only the same complex term?                   | The term is enough, but never across species. A stricter option can come later                | As it was. "Same complex components" is that option |
| Which common chemicals never link models?                                                | The currency chemicals of the GO wiki, and other forms of them that are in models. Not sodium | Changed (#18)                                       |
| Does a protein active in one model and an input in another link them within one species? | Yes, for example a kinase and its target                                                      | New (#19)                                           |
| What links a host to a pathogen?                                                         | Rules come later                                                                              | Nothing yet (#20)                                   |

## Still open

| Question                                                                                                                                                                                       | Guess, which is what is built                                               |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| With "Same inputs" or "Same outputs", must the chemical also be in the same place?                                                                                                             | No, only the same chemical, since the spec asks for the place only in links |
| IGF1 is "hormone activity" in two of the signaling models and "growth factor activity" in a third, so it is two boxes. HTR4 is two boxes in the gut models for the same reason. Is that right? | Yes, since the functions differ                                             |
| Are the shared units below the ones to expect?                                                                                                                                                 | Yes                                                                         |

## Models to check against

From the curators, on 24 December 2026. They came without the units to expect, so this is what the app finds.

| Set                       | Models                                                                      | Shared units                                                       | Links                                                                                    |
| ------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| Metabolism, fission yeast | `665912ed00000015` `6690711d00000331` `67f85f2b00003383` `663d668500000596` | isu1, jac1, sdh8                                                   | 8 proteins, such as the assembly factors of complex II to its subunits. Ubiquinol        |
| Metabolism, sphingolipids | `685de18700001148` `685de18700004836`                                       | Serine palmitoyltransferase complex, KDSR, DEGS1, UGCG             | None                                                                                     |
| Signaling                 | `6ab067da00014326` `6ab067da00014325` `66a3e0bb00001076` `66a3e0bb00001036` | IGF1R in all four. IGF1, IGFBP4, IGFBP5, PAPPA, PAPPA2, IRS1, IRS2 | IGFBP4 and IGFBP5 to the other IGF1                                                      |
| Gut bacteria and human    | `62f58d8800002115` `666b894f00001546` `62f58d8800001738`                    | HTR4                                                               | None. Serotonin would link two, but one gives it no location. It is listed in the checks |

For a model with a unit twice, use `6ab067da00008260` or `6aff774700002117`, which have GNB5 twice.
