## ADDED Requirements

### Requirement: Lines around boxes

In "Boxes", with up to 130 boxes, the system SHALL draw the lines between boxes around other units and molecules, not
through them. While it works out the places, it SHALL show "Arranging the graph...". The name of a relation SHALL be on a
part of its line where it covers no box and no other name, if there is one.

#### Scenario: Five models

- **WHEN** the curator opens five models that share units
- **THEN** no line runs through a unit or a molecule it doesn't belong to

#### Scenario: Very many boxes

- **WHEN** the open models have more than 130 boxes together
- **THEN** the lines are straight, and the graph appears without a long wait

## MODIFIED Requirements

### Requirement: Moving around the graph

The system SHALL let the curator move the view by scrolling or by dragging the background, zoom at the pointer with Ctrl and the scroll wheel, and drag boxes and molecules. "Fit to window" SHALL bring the whole graph into view. Dragging MUST NOT change any model.

#### Scenario: Drag a box

- **WHEN** the curator drags a box
- **THEN** the box moves, its arrows follow in a straight line, the other arrows stay, and nothing is saved to Noctua
