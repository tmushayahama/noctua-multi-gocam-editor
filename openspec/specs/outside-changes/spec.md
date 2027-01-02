# outside-changes Specification

## Purpose

Tell a curator when an open model was changed by someone else, without disturbing what they see.

## Requirements

### Requirement: Notice of a change

The system SHALL say when an open model may have changed in Noctua since the page read it: when someone else, or the
curator in another window, changed it, and for every open model after the connection to Noctua was lost for a while. It
SHALL name the models and offer **Reload** for each, and **Reload all** for several. It MUST NOT do so for changes saved
from this page.

#### Scenario: Changed in the Visual Pathway Editor

- **WHEN** someone saves a change to an open model
- **THEN** the page says "May have changed in Noctua since this page read them:" with the model's title and **Reload**

#### Scenario: Own save

- **WHEN** the curator saves a change on this page
- **THEN** there is no notice

#### Scenario: Changed again during a reload

- **WHEN** someone saves another change while the model is being reloaded
- **THEN** the notice stays until the curator reloads it once more

#### Scenario: Connection lost

- **WHEN** three models are open and the page is connected to Noctua again after a break
- **THEN** all three are named, with **Reload all**

### Requirement: Reload keeps the view

Reloading one model, or saving a change to it, SHALL keep the position of every box that is still
there, the zoom, and the selection. New boxes SHALL be placed next to where they came from or below the
rest.

#### Scenario: One model reloads

- **WHEN** the curator has moved boxes and clicks **Reload**
- **THEN** the boxes stay where they were and the same boxes are selected

### Requirement: No saving over unseen changes

The system SHALL NOT save a change to a model with such a notice. The dialog SHALL say "This model may have changed in
Noctua. Reload it before saving." and offer **Reload**. What was entered SHALL be kept after that, unless the unit or
relation itself changed. Then the form SHALL start again and the page say so.

#### Scenario: Changed while a dialog is open

- **WHEN** a model is changed by someone else while the curator is editing it
- **THEN** **Save** is disabled and the dialog says why

#### Scenario: Reload in the dialog

- **WHEN** another unit was changed, and the curator clicks **Reload** in the dialog
- **THEN** what was entered is still there and can be saved

#### Scenario: The same unit was changed

- **WHEN** the unit that is being edited was changed, and the curator clicks **Reload**
- **THEN** the form shows the unit as it is now, and the page says "This unit was changed in Noctua, so the form starts
  again."

#### Scenario: Many models

- **WHEN** one of the models in "Change a term" may have changed
- **THEN** it has its own **Reload**, and the others can be saved
