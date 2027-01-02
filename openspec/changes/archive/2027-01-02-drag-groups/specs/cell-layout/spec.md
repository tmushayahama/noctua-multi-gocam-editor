## MODIFIED Requirements

### Requirement: Moving things between boxes

The system SHALL let the curator move a cell box by its title or an empty place in it, with everything in it, and SHALL
let the curator drag a unit into or out of a box. This MUST change only the drawing, not the model.

#### Scenario: Drag a cell

- **WHEN** the curator drags the title of a cell box
- **THEN** its organelle boxes, units and molecules move with it

#### Scenario: Drop a unit in a cell

- **WHEN** the curator drags a unit with no cell type into a cell box
- **THEN** it moves with that box from then on, and nothing is saved to Noctua
