# Spec Delta

## MODIFIED Requirements

### Requirement: Matching units are one box

The system SHALL draw units from different models as one box when all three match: the enabler, the molecular function, and the biological processes the function is directly linked to. Terms match when their IDs and any "NOT" are the same, and processes also need the same relation. Everything else, including cell type, location and complex components, MUST NOT affect the match unless a join option says so.

#### Scenario: Same step in two models

- **WHEN** two open models each have a unit with the same enabler, function and process
- **THEN** one box is drawn for both

#### Scenario: Different cell types

- **WHEN** no join option is on, and two units match on all three but one is in a rod cell and the other in a cone cell
- **THEN** one box is drawn for both

#### Scenario: A NOT function

- **WHEN** two units match except that one function is "NOT"
- **THEN** two boxes are drawn

### Requirement: Molecules are separate

The system SHALL draw each molecule of each model as its own circle, unless "Join molecules inside the cell" is on, showing its name and, when the model gives one, its location.

#### Scenario: Same molecule in two models

- **WHEN** the option is off and two models each have cGMP as an input of the same shared unit
- **THEN** two cGMP circles are drawn

### Requirement: Drawing follows the list of models

The system SHALL redraw the graph when a model is added or removed or an option or layout is changed, once every model has loaded or failed, and SHALL show "Loading models..." until then. A model that could not be opened SHALL be left out. Each redraw SHALL arrange the graph again and fit it in the window.

#### Scenario: One model fails

- **WHEN** three models are opened and one can't be
- **THEN** the other two are drawn

#### Scenario: Removing a model

- **WHEN** the curator removes a model
- **THEN** units only it had disappear, and boxes it shared have one model fewer

### Requirement: Moving around the graph

The system SHALL let the curator move the view by scrolling or by dragging the background, zoom at the pointer with Ctrl and the scroll wheel, and drag boxes and molecules. "Fit to window" SHALL bring the whole graph into view. Dragging MUST NOT change any model.

#### Scenario: Drag a box

- **WHEN** the curator drags a box
- **THEN** the box moves, its arrows follow, and nothing is saved to Noctua
