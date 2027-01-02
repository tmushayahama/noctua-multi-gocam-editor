# cell-layout Specification

## Purpose
Show where the steps of a pathway happen by arranging them in boxes for cell types and organelles.

## Requirements

### Requirement: A box per cell type

The system SHALL offer the layouts "Flow", "Cell types" and "Models". In "Cell types", units SHALL be drawn
inside a box for their cell type, and inside that in a box for their location. A cell type that is part
of another SHALL have its own box, named for example "ON-bipolar cell, part of cone retinal bipolar
cell". The layout SHALL be part of the page address.

#### Scenario: Switch layout

- **WHEN** the curator chooses "Cell types" for the 16 rod and cone models
- **THEN** there is a box for rod cells and a box for cone cells, with the units inside

### Requirement: Units of different cell types are apart

The system SHALL keep units of different cell types apart in the "Cell types" layout, as if "Same cell
type" were on, and SHALL show that option as on and locked. This also goes for units that the curator treats
as the same. The system MUST NOT show near-misses between cell types in this layout.

#### Scenario: Box shared by rod and cone

- **WHEN** a box joins rod and cone units in "Flow" and the curator chooses "Cell types"
- **THEN** there is one box in the rod cell and one in the cone cell

#### Scenario: Joined by hand

- **WHEN** the curator treats a rod and a cone unit as the same in "Flow" and chooses "Cell types"
- **THEN** they are two boxes, and one again back in "Flow"

### Requirement: Units with no cell type

The system SHALL draw units with no cell type outside the cell boxes, with a dashed orange outline.

#### Scenario: Missing cell type

- **WHEN** a unit has no cell type
- **THEN** it is outside every cell box and has a dashed orange outline

### Requirement: Molecules in the layout

The system SHALL draw a molecule inside a cell box when its model places it in that cell type, or when
it is inside the cell and all units it is connected to are in that box. Other molecules, including
those outside the cell, SHALL be drawn outside the boxes.

#### Scenario: Neurotransmitter

- **WHEN** a molecule is in the synaptic cleft
- **THEN** it is drawn outside the cell boxes

### Requirement: Moving things between boxes

The system SHALL let the curator move a cell box by its title or an empty place in it, with everything in it, and SHALL
let the curator drag a unit into or out of a box. This MUST change only the drawing, not the model.

#### Scenario: Drag a cell

- **WHEN** the curator drags the title of a cell box
- **THEN** its organelle boxes, units and molecules move with it

#### Scenario: Drop a unit in a cell

- **WHEN** the curator drags a unit with no cell type into a cell box
- **THEN** it moves with that box from then on, and nothing is saved to Noctua

### Requirement: Cells in rows

In "Cell types" the system SHALL put the cells in the order of the flow, in as many rows as fill the page best. Every
second row SHALL go from right to left, so that what follows each other stays close.

#### Scenario: Five cell types

- **WHEN** the curator chooses "Cell types" for models with five cell types that follow each other
- **THEN** they are in two rows, and not in one long strip
