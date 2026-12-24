# Spec Delta

## MODIFIED Requirements

### Requirement: Units that did not join

The system SHALL list, under "Checks", every enabler that has more than one box across different
models, with the reasons: "Species differs" or "Species missing", "Function differs", "Function missing",
"Process differs" and "Process missing" for the terms that have to match, and for each join option that is
on, "Cell type differs", "Components differ", "Location differs" or "Inputs or outputs differ". When there
is no such reason it SHALL say "More than once in a model".

#### Scenario: Different process

- **WHEN** units join on process, and two models have the same enabler with different processes
- **THEN** the enabler is listed with "Process differs"

#### Scenario: A NOT function

- **WHEN** two units are apart because one function is "NOT", with any match chosen
- **THEN** the enabler is listed with "Function differs"

#### Scenario: Human and mouse complex

- **WHEN** a human and a mouse model have the same complex with the same function
- **THEN** the complex is listed with "Species differs"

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
