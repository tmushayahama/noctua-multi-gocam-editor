# Issues to raise

Each H1 below the first line is a standalone GitHub issue: the heading is the title and the text
under it is the body. They are in the order to build them. Once an issue is raised, put its number
next to the title here, e.g. `(#3)`, and use it in the OpenSpec proposal.

**Status (2026-12-23):** everything down to "Dependencies" is built. It was merged in #10, except "Open
together", which waits in the landing page repository. The issues after it come from the GO-CAM Collator
specs. All are built except "Host and microbe", which waits for rules from the curators. Their answers of
2026-12-24 are built too (#18, #19).

**Words used**

- **Unit** — one activity in one model: a protein or complex, its function (MF) and its process (BP).
- **Join** — draw matching units from different models as one box. Only the drawing changes; the
  models stay separate in Noctua.
- **Shared box** — a box that stands for units from two or more models.

**Decided (2026-12-22)**

- The app both views and edits models.
- What the GO-CAM Collator specs decide is followed, except that they are read-only first
  (2026-12-23). See [research/collator-specs.md](research/collator-specs.md).
- Units join when enabler and MF match, as the Collator specs decide (changed 2026-12-23; it was enabler,
  MF and BP). BP, or both, can be chosen instead. Rod and cone versions of a unit therefore become one box.
- A chemical links models wherever it is, also outside the cell, but never two cell types. A currency chemical only links
  when it is used specifically. A protein that is active in one model links to a unit that has it as input in another, and
  to a complex it is part of (answers from the curators, 2026-12-24).
- When a shared box is edited, the curator ticks which models change.
- When a term changes, the curator is asked every time what happens to its evidence.
- Tens of models at once (about 40), drawn with JointJS.
- The name is `noctua-multi-gocam-editor`, shown as "Multi GO-CAM Editor".

Background: [research/](research/README.md).

---

# Canvas: try 39 models in JointJS before building on it (#1)

The Visual Pathway Editor has only ever drawn one model. Check JointJS can handle our size first.

- [ ] Draw the 39-model vision list (150 units) with boxes nested inside cell-type boxes
- [ ] Try zoom, pan, dragging a box, and dragging a cell with everything in it
- [ ] Write down what was slow, and decide: keep JointJS or switch to Cytoscape
- [ ] If we keep it, decide between `jointjs` (deprecated on npm) and its replacement `@joint/core`

---

# Load models: open many models from a list of IDs (#2)

- [ ] Paste model IDs separated by spaces, commas or new lines, with or without `gomodel:`
- [ ] Open a link that already has the IDs in it
- [ ] Add or remove a model without reloading the others
- [ ] Show a list of loaded models with title and state
- [ ] If a model fails to load, name it and say why; the others still open
- [ ] Every unit, arrow and field remembers which model it came from (editing depends on this)

---

# Join: draw matching units as one box (#3)

- [ ] Join units from different models when enabler, MF and BP all match
- [ ] If any of the three is missing, do not join
- [ ] Never join two units of the same model
- [ ] Show on the box how many models share it
- [ ] Draw arrows from all the models, and name unknown relations instead of dropping them
- [ ] Compare with the counts in `docs/research/join-rules.md` (16 rod and cone models: 57 units
      become 29 boxes, 16 of them shared) and explain any difference

**Known effect:** some boxes will combine rod and cone cells. Two of them combine different proteins,
because the complexes share a GO term: the rod CNG channel is CNGA1/CNGB1 and the cone one is
CNGA3/CNGB3. The two issues below are how a curator sees that and separates them.

---

# Join options: let the curator make the rule stricter (#4)

Off by default, each one splits boxes that no longer match:

- [ ] Cell type must match
- [ ] Complex components must match
- [ ] CC must match
- [ ] Inputs and outputs must match
- [ ] The graph updates without reloading the models
- [ ] The options are part of the shared link, so another person sees the same graph

---

# Box details: show every model behind a shared box (#5)

- [ ] Clicking a box lists every source model by title
- [ ] Show each model's MF, BP, CC, cell type, complex components, inputs, outputs and evidence
- [ ] Mark anything the models disagree on
- [ ] Link each model to the Visual Pathway Editor

---

# Canvas tools: find your way around a large graph (#6)

- [ ] Search by gene or term, listing every match
- [ ] Color by model, or by shared and not shared
- [ ] Highlight one model and fade the rest
- [ ] Show only shared boxes
- [ ] Show less text when zoomed out so labels stay readable
- [ ] Select several boxes with a rectangle or shift-click
- [ ] Export a PNG

---

# Cell locations: draw boxes for cell types (#7)

- [ ] A layout with one box per cell type and its units inside
- [ ] Units with no cell type stay outside and are marked
- [ ] Organelle boxes inside the cell boxes
- [ ] Moving a unit into a cell box changes only the drawing, not the model

**To decide:** a shared box can belong to two cell types (rod and cone). In this layout, should it be
split into one box per cell, or drawn between the cells?

---

# Join checks: explain why units did not join (#8)

- [ ] List units with the same enabler that did not join, and what differs: MF, BP, or missing value
- [ ] Also list shared boxes that combine different cell types or complex components
- [ ] Clicking an item shows the units on the canvas
- [ ] Group or filter the list, since it is long for large sets

---

# Single edits: change one unit in one model (#9)

- [ ] Add, edit or delete a unit, and its evidence and causal relations
- [ ] On a shared box, the curator first picks which model to edit
- [ ] The dialog always shows the title of the model being changed
- [ ] When a term changes, ask whether to keep or replace its evidence, with nothing preselected
- [ ] Changing a CC keeps its cell type and changing a BP keeps its parent process
- [ ] Say so before saving if the unit will stop being shared, or will join another box
- [ ] Causal relations can only be drawn between units of the same model; say why when refused
- [ ] Warn before editing another group's model
- [ ] After saving, reload only the model that changed
- [ ] Logged-out users can view but not edit

---

# Multiple edits: change many units at once

- [ ] Select units, then change the BP, CC, cell type or anatomy on all of them
- [ ] List the affected models by title, all ticked; the curator can untick any
- [ ] Ask whether to keep or replace the evidence, with nothing preselected
- [ ] Preview by model: old term, new term, and units that will be skipped with the reason
- [ ] Save one model at a time and show progress. Noctua cannot save several models in one step
- [ ] Show a result per model: saved, failed with the reason, or skipped
- [ ] Retry only the failed models
- [ ] Reload a model whose save failed, so the screen matches the server
- [ ] Set a limit on units per save (the Visual Pathway Editor stops at 13)

**Check first, on the development server:** Minerva's code suggests a failed save can leave part of
the change in the server's memory. Confirm what happens before building this.

---

# Other people's changes: warn when an open model changes

- [ ] Say which open model changed, and offer to reload it
- [ ] Do not warn about the curator's own saves
- [ ] Keep the layout and the selection when one model reloads

---

# Pick models: open several from the landing page

Part of this belongs in the `noctua-landing-page` repository.

- [ ] Tick several models in the landing page's search results and choose "Open together"
- [ ] From an open model, suggest related models and say why they are related

---

# Dependencies: fix the audit warnings in the development tools

`npm audit` reported 4 warnings (2 critical, 2 high) on 2026-12-22, from `@fission-ai/openspec` and
`jsdom`. Neither is part of the built app. Both fixes are major version upgrades.

- [ ] Upgrade `jsdom` and check the unit tests
- [ ] Upgrade `@fission-ai/openspec` to 2.x and check the `/opsx` commands

---

# Species and copies: join what belongs together

- [x] Read the species of each model and show it in the list
- [x] Never join units of two species. A human and a mouse complex have the same GO term
- [x] Say so when the open models are of more than one species
- [x] Put all copies of a unit in one model in the same box, marked "×2"
- [x] List each copy in the details with its own Edit and Delete, and count models, not units

---

# More to match on: the rest of the join options

- [x] Add "Same anatomy", "Same happens during" and "Same downstream units"
- [x] Split "Same inputs and outputs" in two
- [x] Stop counting "happens during" as one of a unit's processes
- [x] Show next to each option how many shared boxes it would leave
- [x] Add a "PomBase-like" choice: process, location, happens during, inputs and outputs

---

# Model boxes: a layout with one box per model

- [x] A third layout, next to "Flow" and "Cell types", with each model's units in a box with its title
- [x] Shared boxes stand between the models they belong to, with a bead in the color of each
- [x] A dashed outline for models that are not in production
- [x] Open on the most connected model at a readable size
- [x] Hide a model without closing it, and hide models that share nothing
- [x] Try it with 40 models, and write down from how many it stops being useful: useful up to about 10. From
      16 on, many boxes are empty because everything in them is shared

---

# Chemical links: show what one model makes and another uses

- [x] Link two models when a chemical is an output in one and is used in the other, at the same location.
      Used means it is an input, activator or inhibitor
- [x] Ignore common chemicals such as water and ATP
- [x] Draw the links differently from relations, with no Edit or Delete, since they are in no model
- [x] Let the curator turn them off
- [x] List a chemical as a check when its location is missing on one side

---

# Chemical links: follow the curators' answers (#18)

- [x] A chemical that activates or inhibits a unit counts as used by it, as before
- [x] Chemicals outside the cell link models too, such as glutamate in the synaptic cleft
- [x] No links for the currency chemicals of the GO wiki, in every form that models use. Sodium does link
- [x] Never link models that give different species
- [x] "Join molecules" also joins those outside the cell

---

# Protein links: active in one model, input in another (#19)

- [x] A dashed line from the unit that has the protein as input to the box where it is active
- [x] Only where no relation connects the two boxes already
- [x] Details that name the models on both sides, and no Edit or Delete
- [x] A switch in the key, and in the exported graph

---

# Near-misses: show on the graph what almost joined

- [x] A dashed line between boxes with the same enabler and function that an option keeps apart, with
      what differs
- [x] "Treat as same" and "Split this box", worded so it is clear that only the drawing changes
- [x] Offer "Change a term" next to them, for a difference that is a mistake
- [x] In the details, mark whether a difference keeps units apart or is ignored by the rule
- [x] List obsolete terms in the checks

---

# Export: more than a PNG

- [x] SVG of the whole graph
- [x] A table of the shared boxes with their models (TSV)
- [x] The joined graph as a file for reading only, never offered for loading into Noctua

---

# Host and microbe: decide what links them (#20)

Waits for rules from the curators. Their example set is about gut bacteria: `62f58d8800002115`, `666b894f00001546`
and `62f58d8800001738`. Two of the three give two species each, and in those the bacterium and its host are in the same
model, connected by chemicals such as tryptamine, not by proteins. The Collator specs expect a protein of the pathogen
that is an input in the host model.

- [ ] Decide what links a host model to one with a microbe: chemicals, proteins or both
- [ ] Decide how to tell which species a unit belongs to in a model that gives two

---

# Workspace: choose models, keep them, and look at them in other ways

- [x] A popup to find models, with the fields of the landing page (such as gene, term, model ID, title and contributor),
      one field for all of them, and a preview that says what a model shares with the open ones
- [x] Lists of models under a name, kept in the browser, and downloaded or opened as a file
- [x] Plain boxes like in the curators' prototype as the default, a network of models or units, and the cell drawing as an
      option
- [x] Relations with the colors, dashes and ends of the GO-CAM viewer, as in the Alliance pathway preview
- [x] Lines that go around the boxes, and a graph that opens as a whole when its names can be read
- [x] Follow the flow from a unit through relations and links across models, and the way between two units
- [x] A table of all units and molecules, to sort, filter and download
- [x] How much every two models have in common, at a glance
- [ ] Lists that are kept in Noctua, so they are there on another computer. Noctua has no place for them yet
