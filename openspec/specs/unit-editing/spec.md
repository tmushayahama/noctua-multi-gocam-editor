# unit-editing Specification

## Purpose

Let a curator add, change or delete one unit or molecule in one model while looking at many.

## Requirements

### Requirement: Only logged-in curators edit

The system SHALL show buttons that change a model only to a logged-in curator. Others SHALL see "Log
in to edit." in the details of a box.

#### Scenario: Logged out

- **WHEN** a curator who is not logged in clicks a box
- **THEN** the details have no edit buttons and say "Log in to edit."

### Requirement: Choose the model first

The system SHALL offer **Edit** and **Delete** next to each model in the details of a box, or next to each
copy when a model has several. An edit SHALL change only that unit of that model. The dialog SHALL show
the title of the model being changed.

#### Scenario: Box shared by 8 models

- **WHEN** the curator clicks **Edit** next to the third model of a shared box
- **THEN** the dialog shows the title of that model and the terms and evidence it gives

#### Scenario: One of two copies

- **WHEN** the curator clicks **Edit** next to the second copy, changes it and saves
- **THEN** the first copy is unchanged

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

### Requirement: Evidence of a changed term

When a term that has evidence is changed, the system SHALL ask "The evidence was given for the old
term. Keep it?" with the answers "Keep evidence" and "Replace evidence", and neither chosen. The change
MUST NOT be saved until the curator answers.

#### Scenario: No answer yet

- **WHEN** the curator changes a process that has evidence and clicks **Save** without answering
- **THEN** nothing is saved and the row says "Keep or replace the evidence."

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

### Requirement: Effect on the joined graph

The system SHALL say in the dialog, before saving, when the change makes a unit stop being shared or
join another box, with the titles of the models. When the model has the same unit already, it SHALL say
"This model already has this unit. Both will be drawn as one box."

#### Scenario: Leaving a shared box

- **WHEN** the curator changes the function of a unit in a box shared by 4 models
- **THEN** the dialog says "This unit will no longer be shared with 3 models:" and lists their titles

#### Scenario: Adding a unit again

- **WHEN** the curator adds a unit with the enabler and function of one the model has
- **THEN** the dialog says that the model already has it, and saving is still possible

### Requirement: Add a unit or molecule

The system SHALL offer **Add** with "Unit" and "Molecule". The curator MUST choose the model, unless
only one is open.

#### Scenario: Add a unit

- **WHEN** the curator adds a unit to one of several open models and saves
- **THEN** it is saved in that model and shown and selected on the canvas

### Requirement: Delete a unit or molecule

The system SHALL ask before deleting, naming the unit and the model, and saying how many relations
go with it. When the model has copies of the unit, it SHALL say which one will be deleted.

#### Scenario: Delete one unit of a shared box

- **WHEN** the curator deletes a unit from one model of a box shared by 3
- **THEN** the other two models are unchanged and the box says "2 models"

#### Scenario: Delete a copy

- **WHEN** the curator clicks **Delete** next to the second copy of GNB5
- **THEN** the dialog says "Only copy 2 will be deleted (Inputs: RGS11 Hsap)."

### Requirement: Another group's model

The system SHALL warn in the dialog when the model belongs to groups the curator is not in: "This model
belongs to another group:" with the names of the groups.

#### Scenario: Not a member

- **WHEN** the curator edits a model of a group they are not in
- **THEN** the dialog shows the warning, and saving is still possible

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
