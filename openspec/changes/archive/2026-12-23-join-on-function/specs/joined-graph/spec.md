# Spec Delta

## MODIFIED Requirements

### Requirement: Matching units are one box

The system SHALL draw units from different models as one box when they have the same enabler and the same molecular function, unless the curator chooses another match. Terms match when their IDs and any "NOT" are the same, and processes also need the same relation. Everything else, including the process, MUST NOT affect the match unless a join option says so. A "NOT" function MUST NOT join one without "NOT", whatever the match.

#### Scenario: Same step in two models

- **WHEN** two open models each have a unit with the same enabler and function
- **THEN** one box is drawn for both, and it lists the processes of both

#### Scenario: Broader and narrower function

- **WHEN** two units have the same enabler, and their functions are "G protein-coupled receptor kinase activity" and "rhodopsin kinase activity"
- **THEN** two boxes are drawn

#### Scenario: Different cell types

- **WHEN** no join option is on, and two matching units are in a rod cell and a cone cell
- **THEN** one box is drawn for both

#### Scenario: A NOT function

- **WHEN** two units match except that one function is "NOT"
- **THEN** two boxes are drawn

#### Scenario: A NOT process

- **WHEN** units join on process, and two units match except that one process is "NOT"
- **THEN** two boxes are drawn
