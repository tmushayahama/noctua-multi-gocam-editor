# outside-changes Specification

## Purpose

Tell a curator when an open model was changed by someone else, without disturbing what they see.

## Requirements

### Requirement: Notice of a change

The system SHALL say when an open model is changed in Noctua by someone else, or by the curator in
another window, naming the model and offering **Reload**. It MUST NOT do so for changes saved from this
page.

#### Scenario: Changed in the Visual Pathway Editor

- **WHEN** someone saves a change to an open model
- **THEN** the page says "Changed in Noctua by someone else or in another window:" with the model's
  title and **Reload**

#### Scenario: Own save

- **WHEN** the curator saves a change on this page
- **THEN** there is no notice

### Requirement: Reload keeps the view

Reloading one model, or saving a change to it, SHALL keep the position of every box that is still
there, the zoom, and the selection. New boxes SHALL be placed next to where they came from or below the
rest.

#### Scenario: One model reloads

- **WHEN** the curator has moved boxes and clicks **Reload**
- **THEN** the boxes stay where they were and the same boxes are selected

### Requirement: No saving over unseen changes

The system SHALL NOT save a change to a model with such a notice. The dialog SHALL say "Someone changed
this model. Reload it before editing."

#### Scenario: Changed while a dialog is open

- **WHEN** a model is changed by someone else while the curator is editing it
- **THEN** **Save** is disabled and the dialog says why
