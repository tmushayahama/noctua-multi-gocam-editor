## MODIFIED Requirements

### Requirement: Highlight one model

The system SHALL let the curator highlight a model in the list, fading every box, molecule and arrow
that is not in it. Clicking again, or closing the model, SHALL end it.

#### Scenario: Highlight

- **WHEN** the curator highlights a model
- **THEN** only what is in that model keeps its full color

#### Scenario: Another list

- **WHEN** a model is highlighted and the curator opens a list without it
- **THEN** nothing is faded

### Requirement: Hide models

The system SHALL let the curator hide a model in the list without closing it, and show it again. In every
layout, the graph, the join options, the checks and the dialogs SHALL work as if a hidden model were closed.
The list SHALL say "Hidden" for it, and the page address MUST keep it. A model that is closed and opened again SHALL be
shown.

#### Scenario: Hide one of three

- **WHEN** the curator hides one of three open models
- **THEN** its units are gone, and boxes it shared count one model less

### Requirement: Hide unconnected models

The system SHALL offer "Hide unconnected models", off by default. When it is on, models without a shared box
SHALL be left out of the graph, and the list SHALL say "Hidden, not connected" for them. A model with a
chemical or protein link SHALL stay, unless that kind of link is turned off. So SHALL a model that is the only one.

#### Scenario: One model without a link

- **WHEN** four models are open, one of them is not connected, and the curator turns it on
- **THEN** three models are drawn

#### Scenario: Stricter rule

- **WHEN** it is on, chemical and protein links are off, and a join option leaves nothing shared
- **THEN** no model is drawn, and the list says why

#### Scenario: Only one left

- **WHEN** it is on and the curator closes all models but one
- **THEN** that model is drawn
