## RENAMED Requirements

- FROM: `### Requirement: Lines around boxes`
- TO: `### Requirement: Smooth lines`

## MODIFIED Requirements

### Requirement: Smooth lines

In "Boxes" the system SHALL draw every line between two boxes as one smooth curve, without corners. It SHALL stay out of
units and molecules it doesn't belong to, unless the way around is much longer. Ends of lines SHALL be next to each other,
not on each other, when the side of the box has room. The name of a relation SHALL be on a part of its line where it
covers no box and no other name, if there is one.

#### Scenario: Five models

- **WHEN** the curator opens five models that share units
- **THEN** all lines are curves, and few of them pass behind a box

#### Scenario: Very many boxes

- **WHEN** the curator opens all 41 vision models
- **THEN** the lines are curves too, and the graph appears without a long wait

### Requirement: Moving around the graph

The system SHALL let the curator move the view by scrolling or by dragging the background, zoom at the pointer with Ctrl and the scroll wheel, and drag boxes and molecules. "Fit to window" SHALL bring the whole graph into view. Dragging MUST NOT change any model.

#### Scenario: Drag a box

- **WHEN** the curator drags a box
- **THEN** the box moves, its lines follow as smooth curves, the other lines stay, and nothing is saved to Noctua
