# join-checks Specification

## Purpose
Explain why units a curator may expect to join did not, and point out shared boxes that combine
different things.

## Requirements

### Requirement: Units that did not join

The system SHALL list, under "Checks", every enabler that has more than one box across different
models, with the reasons: "Function differs", "Function missing", "Process differs" and "Process
missing" for the terms that have to match, and for each join option that is on, "Cell type differs",
"Components differ", "Location differs" or "Inputs or outputs differ". When there is no such reason it
SHALL say "Twice in one model".

#### Scenario: Different process

- **WHEN** units join on process, and two models have the same enabler with different processes
- **THEN** the enabler is listed with "Process differs"

#### Scenario: A NOT function

- **WHEN** two units are apart because one function is "NOT", with any match chosen
- **THEN** the enabler is listed with "Function differs"

### Requirement: Mixed boxes

The system SHALL also list shared boxes whose models give different terms: "Mixed functions", "Mixed
processes", "Mixed cell types" or "Mixed components".

#### Scenario: CNG channel

- **WHEN** the 16 rod and cone models are open with no join option on
- **THEN** the CNG channel complex is listed with "Mixed cell types" and "Mixed components"

#### Scenario: Different functions

- **WHEN** units join on process, and the models behind a shared box give different functions
- **THEN** the box is listed with "Mixed functions"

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
