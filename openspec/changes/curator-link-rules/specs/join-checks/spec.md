# join-checks Specification

## MODIFIED Requirements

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

### Requirement: Chemicals without a location

The system SHALL list a chemical that links models when a molecule of the link has no location, with the reason
"Location not stated for a chemical link".

#### Scenario: cGMP

- **WHEN** the three example models are open
- **THEN** cGMP is listed

## ADDED Requirements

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
