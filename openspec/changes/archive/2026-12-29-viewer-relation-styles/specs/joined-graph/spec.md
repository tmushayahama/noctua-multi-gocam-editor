## ADDED Requirements

### Requirement: Looks of relations

A relation SHALL look as in the GO-CAM viewer, which the Alliance pathway preview shows, in every viewer and in the
preview of a model. A dotted line MUST NOT be used for a relation: it is for what the app works out itself.

#### Scenario: Each relation

- **WHEN** a model has a relation of the first column
- **THEN** its line has the color, dashes and end of that row

| Relation | Color | Line | End |
| --- | --- | --- | --- |
| directly positively regulates, is small molecule activator of | green | solid | arrowhead |
| directly negatively regulates, is small molecule inhibitor of | red | solid | bar |
| indirectly positively regulates, positively regulates | green | dashed | arrowhead |
| indirectly negatively regulates, negatively regulates | red | dashed | bar |
| provides input for | purple | solid | arrowhead and circle |
| removes input for | light red | solid | square |
| input of | blue | solid | circle |
| has output | pink | solid | circle |
| immediately constitutively upstream of | light green | solid | circle |
| causally upstream of (or within), positive effect | light green | dashed | arrowhead |
| causally upstream of (or within), negative effect | light red | dashed | bar |
| any other | gray | solid | arrowhead |

#### Scenario: Indirect

- **WHEN** a model says that one unit indirectly positively regulates another
- **THEN** the line between them is green and dashed, and ends in an arrowhead at the second one

#### Scenario: Input and output

- **WHEN** a unit has cGMP as an input and GMP as an output
- **THEN** the line from cGMP is blue, the line to GMP is pink, and both end in a circle

#### Scenario: Worked out by the app

- **WHEN** a chemical made in one model is used in another
- **THEN** the lines of that link are dotted

## MODIFIED Requirements

### Requirement: Arrows from all models

The system SHALL draw every relation between two units, or between a unit and a molecule, from every
open model, labeled with the relation's name, or its ID when Noctua gives no name. The same relation
between the same two boxes SHALL be drawn once, and one between two copies as a loop on their box. An
input SHALL be drawn from the molecule to the unit and labeled "input of".

#### Scenario: Two models with the same arrow

- **WHEN** two models both say that one shared unit directly positively regulates another
- **THEN** one arrow is drawn between the two boxes

#### Scenario: Unfamiliar relation

- **WHEN** a model uses a relation that has no look of its own, or one the app doesn't know
- **THEN** the arrow is drawn in the color of "Other relation" with its name

#### Scenario: Inhibition

- **WHEN** a model says that one unit directly negatively regulates another
- **THEN** the line between them is red and ends in a bar at the second one

#### Scenario: Between two copies

- **WHEN** one copy of a unit directly positively regulates the other
- **THEN** a loop is drawn on their box, and its details say which copy it goes from and to
