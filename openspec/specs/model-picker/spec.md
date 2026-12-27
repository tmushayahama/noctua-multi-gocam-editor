# model-picker Specification

## Purpose

Choose which models to open together, and see what is in a model before it is opened.

## Requirements

### Requirement: A popup to choose models

The system SHALL open a popup with "Find models" in the top bar, with Ctrl+K, and from the page without open models. It
SHALL show filters, the models found, and a preview of one of them. What is chosen SHALL be kept while the filters
change, and until the models are opened or the page is reloaded.

#### Scenario: From two searches

- **WHEN** a curator ticks a model, changes the filters and ticks another one
- **THEN** "Open 2 models" opens both

### Requirement: Preview of a model

The system SHALL show the title, state, date, contributors, groups and species of a model, its units with their
functions, a small drawing of it, and how many of its units and which ones it shares with the open models. The same
preview SHALL open from the title of a model in the list of open models.

#### Scenario: Fits the open models

- **WHEN** a curator looks at a model that has RHO with the same function as an open model
- **THEN** the preview says that it shares 1 unit with the open models, and RHO is gold in the drawing

#### Scenario: Can't be read

- **WHEN** Noctua does not return the model
- **THEN** the preview says why, and the model can still be ticked
