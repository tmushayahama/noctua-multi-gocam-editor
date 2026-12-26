# graph-viewers Specification

## Purpose

Look at the same joined graph in the way that suits the question: plain boxes to read units, a network to see how many
models connect, or a drawing of the cell.

## Requirements

### Requirement: Three viewers

The system SHALL offer the viewers "Boxes", "Network" and "Cell drawing" of the same graph, and show "Boxes" first. The
viewer SHALL be part of the page address. What is selected, highlighted, hidden and joined SHALL stay the same when the
viewer changes.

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

### Requirement: Network

In "Network" the system SHALL show the models as circles, with a line between two models that share units or have links,
wider the more there are and labelled with their number. Clicking a line SHALL select what it stands for. Clicking a
circle SHALL show the preview of that model. "Units" SHALL show every unit and molecule as a circle instead, gold when
models share it.

#### Scenario: What two models share

- **WHEN** a curator clicks the line between two models that share two units
- **THEN** both units are selected and listed in the details

#### Scenario: A model on its own

- **WHEN** a model shares nothing with the others
- **THEN** its circle has no line
