# protein-links Specification

## Purpose
Show where a protein that is an input in one model is active in another, such as a kinase and its target, though no
model says that the two are connected.

## Requirements

### Requirement: Link models by a protein

The system SHALL connect two boxes with a protein link when a unit in one model has a protein or complex as input,
and that protein or complex enables a unit in another model. There SHALL be no protein link between two boxes that a
relation connects already. A complex SHALL only link models that have a species in common, or both give none.

#### Scenario: Kinase and its target

- **WHEN** a kinase has a protein as input in one model, and that protein has a function in another model
- **THEN** a protein link goes from the kinase to that function's box

#### Scenario: Known already

- **WHEN** a model also has a relation between the two boxes
- **THEN** there is no protein link between them

#### Scenario: One model

- **WHEN** a protein is an input and active in the same model only
- **THEN** there is no protein link

### Requirement: Drawing protein links

The system SHALL draw a protein link as a dashed arrow labeled "has input", from the unit that has the protein as
input to the box where the protein is active. Its color MUST differ from relations, chemical links and near-misses.

#### Scenario: Vision models

- **WHEN** the 41 vision models are open
- **THEN** there are 13 protein links

### Requirement: Details of a protein link

When a protein link is clicked, the system SHALL show the protein, the unit it is an input of and what it is active as,
each with its models. It SHALL say that the link is in no model, and MUST NOT offer to edit it.

#### Scenario: Click

- **WHEN** a logged-in curator clicks a protein link
- **THEN** the panel shows both units with their models, without "Edit" or "Delete"
