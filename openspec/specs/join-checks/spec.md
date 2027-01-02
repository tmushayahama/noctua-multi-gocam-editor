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

The system SHALL also list boxes whose units give different terms: "Mixed functions", "Mixed processes" or
"Mixed cell types". A complex that models share SHALL be listed with "Parts not listed" when one of them gives no parts,
and else with "Parts differ" when they give different ones. A box with copies of a unit SHALL be listed with "More than
once in a model".

#### Scenario: CNG channel

- **WHEN** the 16 rod and cone models are open with no join option on
- **THEN** the CNG channel complex is listed with "Mixed cell types" and "Parts differ"

#### Scenario: No parts

- **WHEN** two models share a complex, and only one of them lists its parts
- **THEN** the complex is listed with "Parts not listed"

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

The system SHALL list a chemical that links models when a molecule of the link has no location, with the reason
"Location not stated for a chemical link".

#### Scenario: cGMP

- **WHEN** the three example models are open
- **THEN** cGMP is listed

### Requirement: Chemicals that the cell type keeps apart

The system SHALL list a chemical that one model makes and another uses when it is not linked because of the cell type,
with "Cell type differs for a chemical link" or "Cell type unclear for a chemical link".

#### Scenario: Rods and cones

- **WHEN** the 41 vision models are open
- **THEN** calcium is listed with "Cell type differs for a chemical link"

### Requirement: Unknown functions

The system SHALL list a unit whose function is the most general term, "molecular_function", with "Function unknown".

#### Scenario: sdh8

- **WHEN** the four fission yeast models are open
- **THEN** sdh8 is one shared box, listed with "Function unknown"

### Requirement: Models without links

When several models are open, the system SHALL list by title each model without a shared box, a chemical link or a protein
link, with the reason "Model without links".

#### Scenario: Unrelated model

- **WHEN** three connected models and one that shares nothing are open
- **THEN** only that one is listed with "Model without links", and a click selects its boxes

### Requirement: Other forms of common chemicals

The system SHALL list a common chemical, such as ATP or NAD(+), that a model gives in another form than the one in GO's
list, with the reason "Other form of a common chemical", its ID and the ID in that list.

#### Scenario: Coenzyme A

- **WHEN** a model has coenzyme A as CHEBI:15346
- **THEN** it is listed with "Other form of a common chemical: CHEBI:15346, the GO list has CHEBI:57287"
