## MODIFIED Requirements

### Requirement: Moving around the graph

The system SHALL zoom at the pointer when the curator scrolls, at the same speed in every drawing. It SHALL let them move
the view by dragging anything empty, and drag boxes and molecules. The inside of a model or cell box moves that box,
unless the box is large enough to fill the view. Then it moves the view. "Fit to window" SHALL bring the whole graph into
view. Dragging MUST NOT change any model.

#### Scenario: Drag a box

- **WHEN** the curator drags a box
- **THEN** the box moves, its lines follow as smooth curves, the other lines stay, and nothing is saved to Noctua

#### Scenario: Scroll

- **WHEN** the curator scrolls up over a box
- **THEN** the graph gets larger, and that box stays under the pointer

#### Scenario: Move the view from inside a model

- **WHEN** the curator has zoomed in until the box of a model fills the view, and drags an empty place in it
- **THEN** the whole view moves, and the model stays where it is in the graph
