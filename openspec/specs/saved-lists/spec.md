# saved-lists Specification

## Purpose

Keep models that belong together under a name, and exchange them as links or files.

## Requirements

### Requirement: Save a list of models

The system SHALL save the open models, or the models ticked in the popup, as a list with a name. A list of open models
SHALL also keep the join options, layout and viewer, and opens the way it was last arranged in that browser. Lists SHALL be
kept in the browser, and the page SHALL say so. A name that exists SHALL be replaced only after the curator confirms it.

#### Scenario: Save and open again

- **WHEN** a curator saves three open models as "Vision", closes the page and opens "Vision" later
- **THEN** the three models are shown with the join options and layout of then

#### Scenario: Arranged by hand

- **WHEN** a curator saves three open models, moves a box, and opens the list later
- **THEN** the box is where they put it

### Requirement: Open, add and delete lists

The system SHALL list the saved lists with the number of models and the date. The name SHALL be a link to the page with
those models. Opening one SHALL replace the open models;
"Add" SHALL keep them. Deleting one SHALL ask first.

#### Scenario: Share a list

- **WHEN** a curator copies the link of a list's name and a colleague opens it
- **THEN** the colleague sees the same models with the same join options and layout

#### Scenario: Add

- **WHEN** a curator adds a list with two models while three others are open
- **THEN** five models are open

### Requirement: Download and open a file

The system SHALL download a list as a table (TSV) with the ID, title, state and address of each model. It SHALL open the
models of any text file that has model IDs in it, and say so when there are none.

#### Scenario: There and back

- **WHEN** a curator downloads a list and opens that file on another computer
- **THEN** the same models are opened
