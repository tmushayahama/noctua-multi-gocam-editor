## ADDED Requirements

### Requirement: Names of relations and titles

The name of a relation SHALL be on its line, where it covers no box, title or other name if there is such a place. Lines
between the same two boxes SHALL run side by side, each with its own name. No line SHALL run over the name of a relation
or the title of a model or cell box. This goes for "Cards", "Boxes" and "Cell drawing", and for exported pictures.

#### Scenario: Two relations between the same units

- **WHEN** RHO directly positively regulates GNAT1, and a protein link joins them too
- **THEN** there are two lines beside each other, and both names can be read

#### Scenario: A line across a title

- **WHEN** a line crosses the title of a model box
- **THEN** the title is drawn over the line

## MODIFIED Requirements

### Requirement: Drawing follows the list of models

The system SHALL redraw the graph when a model is added or removed or an option or layout is changed, once every model has
loaded or failed, and SHALL show "Loading models..." until then. A model that could not be opened SHALL be left out. Each
redraw SHALL arrange the graph again, or the way the curator had arranged it.

#### Scenario: One model fails

- **WHEN** three models are opened and one can't be
- **THEN** the other two are drawn

#### Scenario: Removing a model

- **WHEN** the curator removes a model
- **THEN** units only it had disappear, and boxes it shared have one model fewer

### Requirement: Smooth lines

In "Boxes" the system SHALL draw every line between two boxes as one smooth curve, without corners. It SHALL stay out of
units and molecules it doesn't belong to, unless the way around is much longer. Ends of lines SHALL be next to each other,
not on each other, when the side of the box has room.

#### Scenario: Five models

- **WHEN** the curator opens five models that share units
- **THEN** all lines are curves, and few of them pass behind a box

#### Scenario: Very many boxes

- **WHEN** the curator opens all 41 vision models
- **THEN** the lines are curves too, and the graph appears without a long wait
