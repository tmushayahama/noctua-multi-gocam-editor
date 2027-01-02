# relation-editing Specification

## Purpose

Let a curator add, change and delete the relations between units and molecules of one model.

## Requirements

### Requirement: Relation details

The system SHALL show the details of an arrow when it is clicked: the relation, what it goes from and
to, and the models that have it with their evidence. A logged-in curator SHALL see **Edit** and
**Delete** next to each model.

#### Scenario: Shared arrow

- **WHEN** the curator clicks an arrow that 3 models have
- **THEN** the panel lists the 3 models and the evidence each gives

### Requirement: Add a relation

The system SHALL offer **Add relation** when two boxes are selected, and SHALL let the curator swap
their direction. A relation SHALL need at least one evidence with a code and a reference. One that is there already MUST
NOT be added again.

#### Scenario: Two units of one model

- **WHEN** the curator selects two units of the same model, chooses "Regulation", "Positive" and
  "Direct", gives evidence and saves
- **THEN** the arrow "directly positively regulates" is drawn between them

#### Scenario: There already

- **WHEN** the curator chooses a relation that the two units have
- **THEN** nothing is saved and the dialog says "These two have this relation already."

#### Scenario: The model closes

- **WHEN** the dialog is open and the curator goes back to a list without that model
- **THEN** the dialog closes and the page shows that list

### Requirement: Only within one model

The system SHALL allow a relation only between units of the same model. When two boxes have no model
in common it SHALL say "These boxes have no model in common. A relation can only join two units of the
same model." When they have several in common, the curator SHALL choose one.

#### Scenario: Different models

- **WHEN** the curator selects a unit of one model and a unit of another
- **THEN** there is no **Add relation** button, and the panel says why

### Requirement: Relations that fit

The system SHALL offer the relations of the Visual Pathway Editor: "Regulation", "Constitutively
upstream", "Provides input for", "Removes input for" and "Undetermined" between units, "Product" from
a unit to a molecule, and "Regulation" and "Substrate" from a molecule to a unit.

#### Scenario: From a molecule

- **WHEN** the curator adds a relation from a molecule to a unit
- **THEN** only "Regulation" and "Substrate" are offered

### Requirement: Saving a relation

Saving SHALL follow the same rules as saving a unit: one model changes, and a failed save changes
nothing and shows the reason.

#### Scenario: Change a relation that has evidence

- **WHEN** the curator changes "directly positively regulates" to "directly negatively regulates"
- **THEN** the system asks whether to keep or replace the evidence before saving

### Requirement: Relations of copies

When the chosen model has copies of a unit, the system SHALL let the curator choose which copy the
relation goes from or to. For a single selected box with copies it SHALL offer **Add relation between
copies**. The details of an arrow SHALL say which copy each relation goes from and to.

#### Scenario: From one of two copies

- **WHEN** the curator adds a relation from GNB5, which the model has twice, and chooses copy 2
- **THEN** the relation is saved from copy 2, and copy 1 is unchanged

#### Scenario: Between copies

- **WHEN** the curator selects only the GNB5 box and clicks **Add relation between copies**
- **THEN** the dialog has copy 1 and copy 2 as the two ends, and never the same copy twice
