# join-checks Specification

## Purpose
Explain why units a curator may expect to join did not, and point out shared boxes that combine
different things.

## Requirements

### Requirement: Units that did not join

The system SHALL list, under "Checks", every enabler that has more than one box across different
models, with the reasons: "Function differs", "Process differs", "Function or process missing", "Twice
in one model", and for each join option that is on, "Cell type differs", "Components differ",
"Location differs" or "Inputs or outputs differ".

#### Scenario: Different process

- **WHEN** two models have the same enabler and function with different processes
- **THEN** the enabler is listed with "Process differs"

### Requirement: Mixed boxes

The system SHALL also list shared boxes whose models give different cell types, as "Mixed cell types",
or different complex components, as "Mixed components".

#### Scenario: CNG channel

- **WHEN** the 16 rod and cone models are open with no join option on
- **THEN** the CNG channel complex is listed with "Mixed cell types" and "Mixed components"

### Requirement: Find a check on the graph

The system SHALL select the boxes of a check and bring them into view when it is clicked.

#### Scenario: Click

- **WHEN** the curator clicks a check about three boxes
- **THEN** the three boxes are selected and in view

### Requirement: Filter the checks

The system SHALL show the reasons that occur, each with its number of checks, and SHALL list only
checks with the chosen reason when one is clicked. Checks SHALL be in alphabetical order of the
enabler. When there are none the list SHALL say "Nothing to check."

#### Scenario: Filter

- **WHEN** the curator clicks "Process differs"
- **THEN** only checks with that reason are listed
