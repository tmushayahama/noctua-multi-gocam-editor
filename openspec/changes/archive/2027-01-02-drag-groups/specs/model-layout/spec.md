## MODIFIED Requirements

### Requirement: Dragging in the models layout

The system SHALL let the curator move a model box by its title or an empty place in it, with everything in it. A unit
dropped on the box of another model MUST NOT become part of it, in the drawing or in the model.

#### Scenario: Drag a model

- **WHEN** the curator drags an empty place in the box of a model that does not fill the view
- **THEN** the box moves with everything in it, and the other models stay

#### Scenario: Drop on another model

- **WHEN** the curator drags a unit onto the box of another model and then moves that box by its title
- **THEN** the unit stays where it was dropped
