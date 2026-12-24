# chemical-links Specification

## Purpose

Show where one model makes a chemical that another uses, which connects them without a shared unit.

## Requirements

### Requirement: Link models by a chemical

The system SHALL connect models with a chemical link when a unit in one model has the chemical as output, and
a unit in another model has the same chemical at the same location as input, activator or inhibitor. The location
can be outside the cell. The two models MUST have a species in common, or both give none.

#### Scenario: Calcium in the example models

- **WHEN** the three example models are open
- **THEN** one chemical link says "calcium(2+) in cytosol"

#### Scenario: Glutamate

- **WHEN** one model releases glutamate into the synaptic cleft and another uses it there
- **THEN** they are linked

#### Scenario: Another location

- **WHEN** a chemical is made in the cytosol in one model and used in the nucleus in another
- **THEN** they are not linked

#### Scenario: Another species

- **WHEN** calcium is made in the cytosol in a human model and used there in a mouse model
- **THEN** they are not linked

#### Scenario: One model

- **WHEN** a chemical is made and used in the same model only
- **THEN** there is no chemical link

### Requirement: Drawing chemical links

The system SHALL draw one node per chemical and location, with a dashed line from each circle that is made
and to each circle that is used. When models of different species make the chemical, each species SHALL have a node
of its own. Its look MUST differ from units, molecules and relations. When the molecules are drawn as one circle
already, there SHALL be no node.

#### Scenario: Many models

- **WHEN** calcium in the cytosol is made in 12 models and used in 6 others
- **THEN** there is one node with 18 lines

### Requirement: Details of a chemical link

When the node or one of its lines is clicked, the system SHALL list the units that make the chemical and
those that use it, with how they use it and their models. It SHALL say that the link is in no model, and MUST
NOT offer to edit it.

#### Scenario: Click

- **WHEN** a logged-in curator clicks the calcium link
- **THEN** the panel lists who makes and who uses calcium, without "Edit" or "Delete"

### Requirement: Currency chemicals make no links

The system MUST NOT make chemical links for a chemical without a location, or for the currency chemicals of the GO
wiki, in any form that models use: water, AMP, ADP, ATP, GMP, GDP, GTP, protons, oxygen, carbon dioxide, phosphate,
diphosphate, NAD(H), NADP(H), FAD, FADH2 and coenzyme A.

#### Scenario: GTP

- **WHEN** one model makes GTP in the cytosol and another uses it there
- **THEN** they are not linked

#### Scenario: Sodium

- **WHEN** one model brings sodium into the cytosol and another uses it there
- **THEN** they are linked
