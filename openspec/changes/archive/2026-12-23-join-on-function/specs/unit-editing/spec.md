# Spec Delta

## MODIFIED Requirements

### Requirement: Effect on the joined graph

The system SHALL say in the dialog, before saving, when the change makes a unit stop being shared or
join another box, with the titles of the models.

#### Scenario: Leaving a shared box

- **WHEN** the curator changes the function of a unit in a box shared by 4 models
- **THEN** the dialog says "This unit will no longer be shared with 3 models:" and lists their titles
