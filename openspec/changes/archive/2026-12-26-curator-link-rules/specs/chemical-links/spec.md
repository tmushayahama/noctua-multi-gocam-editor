# chemical-links Specification

## MODIFIED Requirements

### Requirement: Link models by a chemical

The system SHALL connect models with a chemical link when a unit in one model has the chemical as output, and
a unit in another model has the same chemical as input, activator or inhibitor. The two models MUST have a species in
common, or both give none. The location SHALL only have to match when "Same location" is on.

#### Scenario: Calcium in the example models

- **WHEN** the three example models are open with "Same location" on
- **THEN** one chemical link says "calcium(2+)" and "in cytosol, retinal rod cell"

#### Scenario: Glutamate

- **WHEN** one model releases glutamate into the synaptic cleft and another uses it in the extracellular region
- **THEN** they are linked, unless "Same location" is on

#### Scenario: Another location

- **WHEN** "Same location" is on, and a chemical is made in the cytosol in one model and used in the nucleus in another
- **THEN** they are not linked

#### Scenario: Another species

- **WHEN** calcium is made in the cytosol in a human model and used there in a mouse model
- **THEN** they are not linked

#### Scenario: One model

- **WHEN** a chemical is made and used in the same model only
- **THEN** there is no chemical link

### Requirement: Drawing chemical links

The system SHALL draw one node per chemical and place, with a dashed line from each circle that is made
and to each circle that is used. The node SHALL say where the chemical is, as far as the models do: the location, or how
many there are, and the cell type. When models of different species make the chemical, each species SHALL have a node
of its own. Its look MUST differ from units, molecules and relations. When the molecules are drawn as one circle
already, there SHALL be no node.

#### Scenario: Many models

- **WHEN** "Same location" is on, and calcium in the cytosol of cone cells is made in 8 models and used in 3 others
- **THEN** there is one node with 11 lines

### Requirement: Details of a chemical link

When the node or one of its lines is clicked, the system SHALL show the locations and the cell type, and list the units
that make the chemical and those that use it, with how they use it and their models. It SHALL say that the link is in no
model, and MUST NOT offer to edit it.

#### Scenario: Click

- **WHEN** a logged-in curator clicks the calcium link
- **THEN** the panel lists who makes and who uses calcium, without "Edit" or "Delete"

### Requirement: Currency chemicals

The system SHALL link the currency chemicals of the GO wiki only when both units use them for something specific: as
activator or inhibitor, or as the only input or the only output of the unit. This counts for every form of water, AMP,
ADP, ATP, GMP, GDP, GTP, protons, oxygen, carbon dioxide, phosphate, diphosphate, NAD(H), NADP(H), FAD, FADH2 and
coenzyme A.

#### Scenario: GTP

- **WHEN** GTP is the only output of a unit in one model and inhibits a unit in another
- **THEN** they are linked

#### Scenario: ATP next to a protein

- **WHEN** one model makes ATP, and a unit in another has ATP and a protein as input
- **THEN** they are not linked

#### Scenario: Sodium

- **WHEN** one model brings sodium into the cytosol and another uses it there
- **THEN** they are linked

## RENAMED Requirements

- FROM: `### Requirement: Currency chemicals make no links`
- TO: `### Requirement: Currency chemicals`

## ADDED Requirements

### Requirement: A location that is missing

The system SHALL link a molecule without a location, and say "location not stated" on its line and in the details. When
the chemical is in several locations in other models, the molecule SHALL have a line to each, and these MUST stay apart.

#### Scenario: cGMP in the example models

- **WHEN** the three example models are open
- **THEN** a chemical link connects cGMP of two models, and the line to the one without a location says "location not
  stated"

#### Scenario: Two places

- **WHEN** "Same location" is on, two models make a chemical in the cytosol and outside the cell, and a third uses it
  without a location
- **THEN** there are two nodes, and the third model has a line to both

### Requirement: Cell types stay apart

The system MUST NOT link a chemical in one cell type to the same chemical in another. The cell type SHALL be that of the
molecule, or else that of the units that make or use it in its model. A molecule without one SHALL be linked, unless other
models have the chemical in several cell types. Outside the cell, which is the extracellular region and all terms below
it, cell types SHALL NOT count.

#### Scenario: Rods and cones

- **WHEN** one model makes calcium in the cytosol of rod cells and another uses it in the cytosol of cone cells
- **THEN** they are not linked

#### Scenario: Between cells

- **WHEN** a rod cell releases glutamate into the synaptic cleft and a bipolar cell uses it there
- **THEN** they are linked

#### Scenario: Missing on one side

- **WHEN** one model makes a chemical in rod cells, another uses it and gives no cell type, and no other model has it
- **THEN** they are linked
