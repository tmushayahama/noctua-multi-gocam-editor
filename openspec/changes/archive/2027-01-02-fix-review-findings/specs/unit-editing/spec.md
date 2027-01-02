## ADDED Requirements

### Requirement: Terms that something else uses

A term that anything else in the model uses SHALL stay in the model when it is removed from a unit, or when the unit is
deleted. Only its relation to the unit goes. In the form such a term can be removed but not changed, and of what is
attached to it only the evidence can be changed. The form SHALL say so.

#### Scenario: Location of two units

- **WHEN** the curator removes a location that another unit of the model also has
- **THEN** the other unit keeps its location and cell type

#### Scenario: Function without an enabler

- **WHEN** the curator deletes a unit whose location is also used by a function without an enabler
- **THEN** the location stays in the model

#### Scenario: Process and function with the same location

- **WHEN** a location belongs to both the function and the process of a unit, and the curator removes the process
- **THEN** the location stays

#### Scenario: Cell type of a shared location

- **WHEN** the curator edits a unit whose location another unit uses too
- **THEN** the cell type has no remove button, and the form says "It belongs to a term that something else in this model
  uses, so only its evidence can be changed here."

### Requirement: Terms that can't be read

A term for which Noctua gives no ID SHALL be shown as "a term that can't be read here". It can be removed but not changed,
and MUST stay as it is when something else is changed.

#### Scenario: Change something else

- **WHEN** a unit has such a location, and the curator changes its process and saves
- **THEN** the location is still in the model

## MODIFIED Requirements

### Requirement: Edit a unit

The system SHALL let the curator change, add and remove the terms of a unit and the evidence for each.
Changing a term SHALL keep everything attached to it: a new location keeps its cell type, and a new
process keeps its parent process. Terms are chosen from a search that offers only terms that fit.

#### Scenario: Change a location

- **WHEN** the curator changes the location of a unit that has a cell type, and saves
- **THEN** the unit has the new location and the same cell type

#### Scenario: Obsolete term

- **WHEN** a search finds a term that is obsolete or not for annotation
- **THEN** it is listed but can't be chosen

#### Scenario: No answer from the search

- **WHEN** the term search gives no answer for 15 seconds
- **THEN** the field says "Couldn't search."

### Requirement: Required information

The system SHALL require an enabler and a function for a unit, and at least one evidence with a code and a reference for
every new or changed term other than the enabler. A molecule itself has no evidence. References MUST start with `PMID:`,
`DOI:` or `GO_REF:`, and several are separated by commas. Problems SHALL be shown next to the row they are about.

#### Scenario: Missing reference

- **WHEN** the curator adds a process with an evidence code and no reference, and clicks **Save**
- **THEN** nothing is saved and the row says "Add a reference such as PMID:12345."

#### Scenario: Two references

- **WHEN** the curator enters "PMID:1, PMID:2" and saves
- **THEN** the evidence has two references in Noctua

#### Scenario: Several values in "With"

- **WHEN** an evidence has several values in "With" and the curator changes only its reference
- **THEN** those values are still separate in Noctua

### Requirement: Saving

A save SHALL change one model, and only that model SHALL be updated on the page. If the save fails, the
system SHALL undo what Noctua had already taken in, show "Couldn't save." with the reason, and keep the
dialog open with what was entered. If undoing fails too, it SHALL say so and offer **Reload**.

#### Scenario: Saved

- **WHEN** a save succeeds
- **THEN** the dialog closes, "Saved." is shown, and no other model is loaded again

#### Scenario: Noctua refuses the change

- **WHEN** Noctua returns an error
- **THEN** the dialog stays open with the reason, and the model is as it was before

#### Scenario: Undoing fails

- **WHEN** Noctua returns an error for the save and for undoing it
- **THEN** the dialog says so, and nothing can be saved to that model until the curator clicks **Reload**
