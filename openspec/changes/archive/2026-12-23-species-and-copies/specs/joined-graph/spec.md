# Spec Delta

## REMOVED Requirements

### Requirement: Units of one model stay apart

**Reason**: The Collator specs decide that all copies of a unit go in one box.

**Migration**: See "Copies of a unit are one box".

## ADDED Requirements

### Requirement: Copies of a unit are one box

The system SHALL draw units of the same model as one box when they match, as it does units of different
models. Two units of one model with different functions MUST stay apart, also when units join on process.
Then a unit of another model SHALL join the one with the same function, if there is one.

#### Scenario: Two matching units in one model

- **WHEN** one model has two matching units and another model has one
- **THEN** one box is drawn for all three

#### Scenario: Two functions in the same process

- **WHEN** units join on process, and two models each have the G-protein beta/gamma complex twice in the
  same process, once with "signaling receptor complex adaptor activity" and once with "ion channel
  regulator activity"
- **THEN** two boxes are drawn, one for each function, and both are shared by the two models

### Requirement: Species never mix

The system SHALL NOT join units of models of different species. This matters for enablers that species
share, such as the GO term of a complex. When only one of the models states its species, such units MUST
stay apart too.

#### Scenario: Human and mouse complex

- **WHEN** a human and a mouse model both have the CNG channel complex with the same function
- **THEN** two boxes are drawn

## MODIFIED Requirements

### Requirement: Shared boxes are marked

The system SHALL show the number of models on a box that more than one model shares, for example
"8 models". When a model has the unit more than once, the box SHALL also show the most copies in one
model, for example "×2". A box for a single unit SHALL have no such mark.

#### Scenario: Shared by eight

- **WHEN** eight open models have the same unit
- **THEN** its box says "8 models"

#### Scenario: Twice in two models

- **WHEN** two open models each have the same unit twice
- **THEN** its box says "2 models, ×2"

#### Scenario: Copies in one model

- **WHEN** only one open model has a unit, and has it twice
- **THEN** its box says "×2" and does not count as shared

### Requirement: Arrows from all models

The system SHALL draw every relation between two units, or between a unit and a molecule, from every
open model, labeled with the relation's name, or its ID when Noctua gives no name. The same relation
between the same two boxes SHALL be drawn once, and one between two copies as a loop on their box. An
input SHALL be drawn from the molecule to the unit and labeled "input of".

#### Scenario: Two models with the same arrow

- **WHEN** two models both say that one shared unit directly positively regulates another
- **THEN** one arrow is drawn between the two boxes

#### Scenario: Unfamiliar relation

- **WHEN** a model uses a relation the app has no color for
- **THEN** the arrow is drawn in black with its name

#### Scenario: Between two copies

- **WHEN** one copy of a unit directly positively regulates the other
- **THEN** a loop is drawn on their box, and its details say which copy it goes from and to
