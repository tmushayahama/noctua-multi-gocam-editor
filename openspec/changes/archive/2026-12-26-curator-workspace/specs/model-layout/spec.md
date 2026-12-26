## MODIFIED Requirements

### Requirement: A box per model

The system SHALL offer the layout "Models" and use it when no other is chosen. In it, each model SHALL have a box with
its number and title, in the color the list of models shows for it. Units and molecules of one model only SHALL be drawn
inside its box. A model with nothing of its own SHALL still have a box. The outline SHALL be dashed for a model that is
not in production.

#### Scenario: Three models

- **WHEN** the curator opens the three example models
- **THEN** there are three boxes with titles, each with that model's own units and molecules inside

#### Scenario: Model in development

- **WHEN** an open model is in development
- **THEN** its box has a dashed outline
