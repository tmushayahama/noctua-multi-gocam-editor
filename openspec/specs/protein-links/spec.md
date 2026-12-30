# protein-links Specification

## Purpose
Show where a protein that is an input in one model is active in another, such as a kinase and its target, though no
model says that the two are connected.

## Requirements

### Requirement: Link models by a protein

The system SHALL connect two boxes with a protein link when a unit in one model has a protein or complex as input,
and that protein or complex enables a unit in another model. It SHALL be left out only when the model with the input has
a unit in the other box too, because the shared box shows the connection already. A complex SHALL only link models that
have a species in common, or both give none.

#### Scenario: Kinase and its target

- **WHEN** a kinase has a protein as input in one model, and that protein has a function in another model
- **THEN** a protein link goes from the kinase to that function's box

#### Scenario: Known already

- **WHEN** both models have the protein with the same function
- **THEN** there is no protein link

#### Scenario: Another function

- **WHEN** both models have the protein, but with different functions
- **THEN** there is a protein link to the box of the other model

#### Scenario: One model

- **WHEN** a protein is an input and active in the same model only
- **THEN** there is no protein link

### Requirement: Drawing protein links

The system SHALL draw a protein link as a dotted arrow. It SHALL be labeled "has input" from the unit that has the protein
as input to the box where the protein is active, and "part of complex" from the protein to the complex. Its color MUST
differ from relations, chemical links and near-misses.

#### Scenario: Vision models

- **WHEN** the 41 vision models are open
- **THEN** there are 6 lines "has input"

#### Scenario: Fission yeast models

- **WHEN** the four fission yeast models are open
- **THEN** there are 7 lines "has input" and 4 lines "part of complex"

### Requirement: Details of a protein link

When a protein link is clicked, the system SHALL show the protein, what it is active as, and the unit it is an input of or
the complex it is part of, each with its models. It SHALL say that the link is in no model, and MUST NOT offer to edit it.

#### Scenario: Click

- **WHEN** a logged-in curator clicks a protein link
- **THEN** the panel shows both units with their models, without "Edit" or "Delete"

### Requirement: Part of a complex

The system SHALL connect a unit to a complex with a protein link when its protein is listed as a part of that complex in
another model, whatever their functions. The two MUST NOT become one box. "Protein links" in the key SHALL turn these
links off too.

#### Scenario: Complex II

- **WHEN** one model has sdh1, and another has complex II with sdh1 as a part
- **THEN** a line "part of complex" goes from sdh1 to complex II
