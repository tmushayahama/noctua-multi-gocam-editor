# Spec Delta

## MODIFIED Requirements

### Requirement: Matching units are one box

The system SHALL draw units from different models as one box when they have the same enabler and the same biological processes that the function is directly linked to, unless the curator chooses another match. Terms match when their IDs and any "NOT" are the same, and processes also need the same relation. Everything else, including the function, MUST NOT affect the match unless a join option says so, except that a "NOT" function MUST NOT join one without "NOT".

#### Scenario: Same step in two models

- **WHEN** two open models each have a unit with the same enabler and process
- **THEN** one box is drawn for both

#### Scenario: Broader and narrower function

- **WHEN** two units have the same enabler and process, and their functions are "G protein-coupled receptor kinase activity" and "rhodopsin kinase activity"
- **THEN** one box is drawn for both, and it lists both functions

#### Scenario: Different cell types

- **WHEN** no join option is on, and two matching units are in a rod cell and a cone cell
- **THEN** one box is drawn for both

#### Scenario: A NOT function

- **WHEN** two units match except that one function is "NOT"
- **THEN** two boxes are drawn

#### Scenario: A NOT process

- **WHEN** two units match except that one process is "NOT"
- **THEN** two boxes are drawn

### Requirement: Units with something missing are not joined

The system SHALL draw a unit as its own box when it has no enabler, or lacks a term that has to match.

#### Scenario: No process

- **WHEN** units join on process, and two units have the same enabler and no process
- **THEN** two boxes are drawn

### Requirement: Units of one model stay apart

The system SHALL never draw two units of the same model as one box. When a model has two units that
match a unit of another model, the one with the same function and process SHALL be the one that joins,
or the first when neither or both have them.

#### Scenario: Two matching units in one model

- **WHEN** one model has two matching units and another model has one
- **THEN** two boxes are drawn, and one of them is shared by both models

#### Scenario: Two functions in the same process

- **WHEN** two models each have the G-protein beta/gamma complex twice in the same process, once with
  "signaling receptor complex adaptor activity" and once with "ion channel regulator activity"
- **THEN** two boxes are drawn, one for each function, and both are shared by the two models
