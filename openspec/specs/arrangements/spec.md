# arrangements Specification

## Purpose
Arrange a graph by hand, without losing it and without fear of a wrong move.

## Requirements

### Requirement: Undo a move

The system SHALL take back the last move with "Undo move" or Ctrl+Z, one move at a time, at most 50. This MUST NOT change
any model. Changes that were saved to Noctua are not undone this way. Another layout, viewer or set of models SHALL start
without moves to take back.

#### Scenario: Two moves

- **WHEN** the curator moves two units and presses Ctrl+Z twice
- **THEN** both are back where they were

#### Scenario: Changed elsewhere

- **WHEN** the curator moves a unit, reloads a model that someone else changed, and clicks "Undo move"
- **THEN** the unit goes back, and the change of the model stays

### Requirement: Arrange again

"Arrange again" SHALL put everything back where the system places it, without what the curator moved. It can be undone as
a move. When nothing was moved it SHALL be disabled.

#### Scenario: Start over

- **WHEN** the curator has moved several boxes and clicks "Arrange again"
- **THEN** the graph is as it was before the first move, and "Undo move" brings the moved boxes back

### Requirement: Keep an arrangement

The browser SHALL keep how the curator arranged a graph, for each set of models with its viewer, layout, join options and
what the key hides. The same set SHALL open that way again, whatever the order of the models. The latest 30 SHALL be kept.
The places MUST NOT be saved in a model. A unit that is new SHALL get a place of its own.

#### Scenario: Reload

- **WHEN** the curator moves a unit and reloads the page
- **THEN** the unit is where they put it

#### Scenario: Another layout and back

- **WHEN** the curator moves a box in "Models", chooses "Flow" and then "Models"
- **THEN** the box is where they put it

#### Scenario: A colleague

- **WHEN** a colleague opens the link of a graph that the curator arranged
- **THEN** they see it as the system arranges it
