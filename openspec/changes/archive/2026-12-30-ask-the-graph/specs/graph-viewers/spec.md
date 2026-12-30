## RENAMED Requirements

- FROM: `### Requirement: Three viewers`
- TO: `### Requirement: Viewers`

## MODIFIED Requirements

### Requirement: Viewers

The system SHALL offer the viewers "Boxes", "Network", "Table" and "Cell drawing" of the same graph, and show "Boxes"
first. The viewer SHALL be part of the page address. What is selected, highlighted, hidden and joined SHALL stay the same
when the viewer changes.

#### Scenario: Change the viewer

- **WHEN** a curator selects a box and chooses "Cell drawing"
- **THEN** the same unit is selected in the cell drawing, and its details stay open

#### Scenario: Many models

- **WHEN** more than 12 models are shown in "Boxes" or "Cell drawing", each in its own box
- **THEN** the page offers the network, and that offer can be closed

#### Scenario: Shared link

- **WHEN** a curator opens a link made while "Network" was shown
- **THEN** the network is shown

### Requirement: Boxes

In "Boxes" the system SHALL draw a unit as a plain box with its enabler and function, and a molecule as a smaller box
with its location. A box of one model SHALL be white, outlined in the color of the model. A box of several models SHALL
be gold, with the number of each model. "All terms" in the key SHALL show every term of the units, off by default.

#### Scenario: A shared unit

- **WHEN** RHO with the same function is in the first and the third model
- **THEN** it is one gold box with the numbers 1 and 3

#### Scenario: All terms

- **WHEN** a curator turns on "All terms"
- **THEN** the boxes also show process, location and the other terms

#### Scenario: All terms of the box in view

- **WHEN** a curator has zoomed in on RHO and turns on "All terms"
- **THEN** RHO stays in the same place at the same zoom, or at 50% when it was smaller

## ADDED Requirements

### Requirement: Table

In "Table" the system SHALL show a row for each unit, or for each molecule, with its models, function, process, location,
cell type, what it comes from, what it leads to and the number of its references. A field in which the models or copies
differ SHALL be marked as in the details. Clicking a row SHALL select the box, and Shift+click several.

#### Scenario: Sort

- **WHEN** the curator clicks "Models" at the top of the table
- **THEN** the units that most models share come first, and clicking it again turns the order around

#### Scenario: Filter

- **WHEN** the curator types a name, term, ID or reference, or ticks "Shared" or "Models differ"
- **THEN** only rows that match all of these are left, and the numbers of units and molecules say how many

#### Scenario: Follow the flow

- **WHEN** the curator chooses "What leads here" for TRPM1 while the table is shown
- **THEN** only TRPM1 and what leads to it is left in the table, until that is closed

#### Scenario: Download

- **WHEN** the curator clicks "Download"
- **THEN** a tab-separated file has the rows that are shown, in that order, with every field by name and ID, the
  references and the models
