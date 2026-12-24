# Spec Delta

## ADDED Requirements

### Requirement: Hide models

The system SHALL let the curator hide a model in the list without closing it, and show it again. In every
layout, the graph, the join options, the checks and the dialogs SHALL work as if a hidden model were closed.
The list SHALL say "Hidden" for it, and the page address MUST keep it.

#### Scenario: Hide one of three

- **WHEN** the curator hides one of three open models
- **THEN** its units are gone, and boxes it shared count one model less

### Requirement: Hide models that share nothing

The system SHALL offer "Hide models that share nothing", off by default. When it is on, models without a
shared box SHALL be left out of the graph, and the list SHALL say "Hidden, shares nothing" for them.

#### Scenario: One model without a link

- **WHEN** four models are open, one of them shares nothing, and the curator turns it on
- **THEN** three models are drawn

#### Scenario: Stricter rule

- **WHEN** it is on, and a join option leaves nothing shared
- **THEN** no model is drawn, and the list says why
