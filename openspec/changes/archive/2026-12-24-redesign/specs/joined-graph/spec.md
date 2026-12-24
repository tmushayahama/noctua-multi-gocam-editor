## MODIFIED Requirements

### Requirement: Shared boxes are marked

In every layout, a box for a unit SHALL have a bead in the color of each of its models. The system SHALL show the
number of models on a box that more than one model shares, for example "8 models". When a model has the unit more
than once, the box SHALL also show the most copies in one model, for example "×2". A box for a single unit SHALL
have no such number.

#### Scenario: Shared by eight

- **WHEN** eight open models have the same unit
- **THEN** its box says "8 models" and has eight beads

#### Scenario: Twice in two models

- **WHEN** two open models each have the same unit twice
- **THEN** its box says "2 models, ×2"

#### Scenario: Copies in one model

- **WHEN** only one open model has a unit, and has it twice
- **THEN** its box says "×2" and does not count as shared

### Requirement: Arrows from all models

The system SHALL draw every relation between two units, or between a unit and a molecule, from every
open model, labeled with the relation's name, or its ID when Noctua gives no name. The same relation
between the same two boxes SHALL be drawn once, and one between two copies as a loop on their box. An
input SHALL be drawn from the molecule to the unit and labeled "input of". A relation that inhibits SHALL end in
a bar, and every other one in an arrowhead.

#### Scenario: Two models with the same arrow

- **WHEN** two models both say that one shared unit directly positively regulates another
- **THEN** one arrow is drawn between the two boxes

#### Scenario: Unfamiliar relation

- **WHEN** a model uses a relation that neither activates nor inhibits, or one the app doesn't know
- **THEN** the arrow is drawn in the color of "Other relation" with its name

#### Scenario: Inhibition

- **WHEN** a model says that one unit directly negatively regulates another
- **THEN** the line between them ends in a bar at the second one

#### Scenario: Between two copies

- **WHEN** one copy of a unit directly positively regulates the other
- **THEN** a loop is drawn on their box, and its details say which copy it goes from and to
