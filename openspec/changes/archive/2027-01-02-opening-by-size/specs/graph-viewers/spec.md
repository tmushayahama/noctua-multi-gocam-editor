## ADDED Requirements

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

## MODIFIED Requirements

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
