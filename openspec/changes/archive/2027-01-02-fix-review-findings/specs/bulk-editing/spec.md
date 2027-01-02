## MODIFIED Requirements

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
