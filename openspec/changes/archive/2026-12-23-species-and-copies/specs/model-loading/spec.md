# Spec Delta

## ADDED Requirements

### Requirement: Models of several species

The system SHALL say above the list when the open models are of more than one species: "These models are
of 2 species:" with their names, and "Units of different species never join."

#### Scenario: Human and mouse

- **WHEN** a human and a mouse model are open
- **THEN** the notice names "Homo sapiens" and "Mus musculus", and both models stay open

#### Scenario: One species

- **WHEN** all open models are human
- **THEN** there is no notice

## MODIFIED Requirements

### Requirement: List of open models

The system SHALL list the open models under the heading "Models" with their number, in the order they
were added. Each SHALL show its title, its state and its species, and "Loading..." while it is being read.
A model with no title SHALL show its ID instead, and so SHALL a species when Noctua gives no name.

#### Scenario: Model loaded

- **WHEN** a model has been read
- **THEN** its row shows the title, the state, for example "production", and the species, for example "Homo
  sapiens"

#### Scenario: Nothing open

- **WHEN** no model is open
- **THEN** the list says "No models open."
