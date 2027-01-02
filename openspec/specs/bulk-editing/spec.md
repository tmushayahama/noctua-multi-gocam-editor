# bulk-editing Specification

## Purpose

Let a curator make the same change to units in many models, and know exactly what was saved.

## Requirements

### Requirement: Change a term of the selected units

The system SHALL offer **Change a term** to a logged-in curator when units are selected. The curator
SHALL choose "Process", "Location", "Cell type" or "Anatomy" and the new term. A unit that has the term
SHALL have it replaced, keeping what is attached to it, and a unit that lacks it SHALL have it added.

#### Scenario: One box in 8 models

- **WHEN** the curator selects a box shared by 8 models and changes its location
- **THEN** the change is offered for the unit in each of the 8 models

### Requirement: Choose the models

The system SHALL list the affected models by title, all ticked. Unticked models MUST NOT be changed.

#### Scenario: Leave one out

- **WHEN** the curator unticks a model and saves
- **THEN** that model is not changed

### Requirement: Evidence for the new term

The system SHALL ask whether to keep or replace the evidence, with neither chosen, and MUST NOT save
until the curator answers. Units where the term is added SHALL need new evidence in either case.

#### Scenario: Keep, with some units lacking the term

- **WHEN** the curator chooses "Keep evidence" and some units have no cell type yet
- **THEN** the dialog asks for evidence for the added terms

### Requirement: Preview

The system SHALL show for each model the units that will change, with the old and the new term, and the
units that will be skipped, with the reason.

#### Scenario: Unit with no location

- **WHEN** the curator changes the cell type and a unit has no location
- **THEN** it is listed as skipped with "Has no location to put the cell type on"

#### Scenario: Nothing to change

- **WHEN** a unit already has the chosen term
- **THEN** it is listed as skipped with "Already has this term"

#### Scenario: Term that something else uses

- **WHEN** the term of a unit is also used by anything else in its model
- **THEN** it is listed as skipped with "Something else uses the same term, so edit it on its own"

#### Scenario: Term that can't be read

- **WHEN** Noctua gives no ID for the term of a unit
- **THEN** it is listed as skipped with "Has a term that can't be read, so remove it first"

### Requirement: Limit

The system SHALL change at most 13 units of a model in one save. For a model with more it SHALL say
"Select at most 13 units of this model." and not save it.

#### Scenario: Too many units

- **WHEN** 15 units of one model are selected
- **THEN** that model can't be saved, and the others can

### Requirement: Saving model by model

The system SHALL save one model at a time and show for each "Waiting", "Saving...", "Saved" or "Failed"
with the reason. A failed model SHALL be put back as it was, and the others SHALL still be saved.

#### Scenario: One model fails

- **WHEN** the third of 8 models can't be saved
- **THEN** the other 7 say "Saved", the third says "Failed" with the reason, and it is unchanged

#### Scenario: Retry

- **WHEN** the curator clicks **Retry failed**
- **THEN** only the failed models are saved again
