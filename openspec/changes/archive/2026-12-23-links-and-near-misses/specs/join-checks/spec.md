# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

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
