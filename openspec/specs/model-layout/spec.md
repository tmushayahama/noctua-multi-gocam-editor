# model-layout Specification

## Purpose

Show how models connect by drawing each one as a box, with what they share between them.

## Requirements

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

### Requirement: Shared boxes between models

In the "Models" layout, the system SHALL draw what models share outside every model box.

#### Scenario: Shared by two models

- **WHEN** two of the open models share RHO
- **THEN** RHO is between the model boxes, with two beads in their colors

### Requirement: Opening on a model

The system SHALL open the "Models" layout on the whole graph when its names can be read at that size. If they can't, it
SHALL open on the model that shares the most boxes, at a size that can be read.

#### Scenario: Few models

- **WHEN** the curator opens five models of about eight boxes each
- **THEN** all five are in view, between the panels, and the gene names can be read

#### Scenario: Many models

- **WHEN** 41 models are open and the curator chooses "Models"
- **THEN** one model is in view, and its title and terms can be read

### Requirement: After an edit

In the "Models" layout, everything SHALL stay in place after an edit, unless a unit becomes shared or is no
longer shared. Then the system SHALL arrange the models again and keep the selected box in view.

#### Scenario: Not shared any more

- **WHEN** the curator deletes a shared unit in one of its two models
- **THEN** the unit of the other model is drawn inside that model's box

#### Scenario: Own unit deleted

- **WHEN** the curator deletes a unit that only one model has
- **THEN** nothing else moves

### Requirement: Dragging in the models layout

The system SHALL let the curator move a model box by its title, with everything in it. A unit dropped on the box of another model MUST NOT
become part of it, in the drawing or in the model.

#### Scenario: Drop on another model

- **WHEN** the curator drags a unit onto the box of another model and then moves that box by its title
- **THEN** the unit stays where it was dropped
