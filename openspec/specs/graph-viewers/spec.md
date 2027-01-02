# graph-viewers Specification

## Purpose

Look at the same joined graph in the way that suits the question: cards or plain boxes to read units, a network to see how many
models connect, or a drawing of the cell.

## Requirements

### Requirement: Viewers

The system SHALL offer the viewers "Cards", "Boxes", "Network", "Table" and "Cell drawing" of the same graph, and show
"Cards" first. The viewer SHALL be part of the page address. What is selected, highlighted, hidden and joined SHALL stay
the same when the viewer changes.

#### Scenario: Change the viewer

- **WHEN** a curator selects a box and chooses "Cell drawing"
- **THEN** the same unit is selected in the cell drawing, and its details stay open

#### Scenario: Many models

- **WHEN** more than 12 models are shown in "Cards", "Boxes" or "Cell drawing", each in its own box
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
- **THEN** RHO stays in the same place at the same zoom, or at 70% when it was smaller

### Requirement: Network

In "Network" the system SHALL show the models as circles, with a line between two models that share units or have links,
wider the more there are and labelled with their number. Clicking a line SHALL select what it stands for. Clicking a
circle SHALL show the preview of that model. "Units" SHALL show every unit and molecule as a circle instead, gold when
models share it. The same graph SHALL look the same every time.

#### Scenario: What two models share

- **WHEN** a curator clicks the line between two models that share two units
- **THEN** both units are selected and listed in the details

#### Scenario: A model on its own

- **WHEN** a model shares nothing with the others
- **THEN** its circle has no line

#### Scenario: A relation between units

- **WHEN** the curator chooses "Units" and clicks a line
- **THEN** that line looks selected, and no other does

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

### Requirement: Cards

In "Cards" the system SHALL draw a unit as a plain box in the colors of "Boxes", which shows more the closer it is: its
name; then also its function and models; then every term with its relation. The box SHALL keep its size and place. A unit
that is looked up SHALL be shown close enough to read its terms.

#### Scenario: Zoom in

- **WHEN** a curator zooms in on GNAO1 from 30% to 130%
- **THEN** its box first says "GNAO1", then also "G protein activity", and then every term, such as "occurs in plasma
  membrane"

#### Scenario: Export

- **WHEN** a curator exports the picture while only names are shown
- **THEN** the boxes in the file have every term

### Requirement: What the graph opens on

"Cards", "Boxes" and "Cell drawing" SHALL open on the whole graph when the functions of the units can be read then.
Otherwise they SHALL open large enough to read them, on the model that shares the most, or without model boxes on the unit
of the most models. The menu of the viewers SHALL offer this as "Automatic", the default, next to "The whole graph",
which always opens on everything. The browser SHALL remember the choice.

#### Scenario: A small graph

- **WHEN** the curator opens one model with four units
- **THEN** all of it is in view, and the functions can be read

#### Scenario: The three rod models

- **WHEN** the curator opens the three example models
- **THEN** the model that shares two units with the others is in view, with those units, and the functions can be read

#### Scenario: Many models

- **WHEN** 41 models are open and the curator chooses "Models"
- **THEN** one model is in view, and its title and terms can be read

#### Scenario: The whole graph

- **WHEN** the curator chooses "The whole graph" after moving a box
- **THEN** every box is in view, the moved one where it was put
- **THEN** other models open on everything too, also after a reload
