# join-checks Specification

## Purpose
Explain why units a curator may expect to join did not, and point out shared boxes that combine
different things.

## Requirements

### Requirement: Units that did not join

The system SHALL list, under "Checks", every enabler that has more than one box across different
models, with the reasons: "Species differs" or "Species missing", "Function differs", "Function missing",
"Process differs" and "Process missing" for the terms that have to match, "Split by hand", and one for each
join option that is on and keeps them apart. When there is no such reason it SHALL say "More than once in a
model".

#### Scenario: Different process

- **WHEN** units join on process, and two models have the same enabler with different processes
- **THEN** the enabler is listed with "Process differs"

#### Scenario: A NOT function

- **WHEN** two units are apart because one function is "NOT", with any match chosen
- **THEN** the enabler is listed with "Function differs"

#### Scenario: Human and mouse complex

- **WHEN** a human and a mouse model have the same complex with the same function
- **THEN** the complex is listed with "Species differs"

#### Scenario: Reasons of the options

- **WHEN** a join option is on and keeps units apart
- **THEN** the enabler is listed with "Cell type differs", "Anatomy differs", "Location differs",
  "Components differ", ""Happens during" differs", "Inputs differ", "Outputs differ" or "Downstream units
  differ"

### Requirement: Mixed boxes

The system SHALL also list boxes whose units give different terms: "Mixed functions", "Mixed processes",
"Mixed cell types" or "Mixed components". A box with copies of a unit SHALL be listed with "More than once
in a model".

#### Scenario: CNG channel

- **WHEN** the 16 rod and cone models are open with no join option on
- **THEN** the CNG channel complex is listed with "Mixed cell types" and "Mixed components"

#### Scenario: Different functions

- **WHEN** units join on process, and the models behind a shared box give different functions
- **THEN** the box is listed with "Mixed functions"

#### Scenario: GNB5 twice

- **WHEN** a model has GNB5 twice with the same function
- **THEN** its box is listed with "More than once in a model"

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

### Requirement: Obsolete terms

The system SHALL list every box and molecule with a term whose name starts with "obsolete", with the reason
"Obsolete term".

#### Scenario: Obsolete process

- **WHEN** a unit has a process that GO has made obsolete
- **THEN** the unit is listed with "Obsolete term"

### Requirement: Chemicals without a location

The system SHALL list a chemical that is made in one model and used in another when only one side gives a
location, with the reason "Location missing for a chemical link". Chemicals that never make links MUST NOT be
listed.

#### Scenario: cGMP

- **WHEN** the three example models are open
- **THEN** cGMP is listed
