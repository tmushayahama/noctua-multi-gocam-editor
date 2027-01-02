## MODIFIED Requirements

### Requirement: Select several boxes

The system SHALL select a box when it is clicked, add it to or remove it from the selection with
Shift+click, and select every box in a rectangle drawn with Shift+drag on the background, which includes the inside of model and cell boxes. Clicking the
background SHALL clear the selection. Dragging a selected box SHALL move all selected boxes.

#### Scenario: Rectangle

- **WHEN** the curator holds Shift and drags a rectangle around three boxes
- **THEN** the three boxes are selected

#### Scenario: Quick rectangle that ends on a box

- **WHEN** the curator draws a rectangle quickly and lets go on a box
- **THEN** that box is selected too
