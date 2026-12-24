# Spec Delta

## MODIFIED Requirements

### Requirement: Choose the model first

The system SHALL offer **Edit** and **Delete** next to each model in the details of a box, or next to each
copy when a model has several. An edit SHALL change only that unit of that model. The dialog SHALL show
the title of the model being changed.

#### Scenario: Box shared by 8 models

- **WHEN** the curator clicks **Edit** next to the third model of a shared box
- **THEN** the dialog shows the title of that model and the terms and evidence it gives

#### Scenario: One of two copies

- **WHEN** the curator clicks **Edit** next to the second copy, changes it and saves
- **THEN** the first copy is unchanged

### Requirement: Effect on the joined graph

The system SHALL say in the dialog, before saving, when the change makes a unit stop being shared or
join another box, with the titles of the models. When the model has the same unit already, it SHALL say
"This model already has this unit. Both will be drawn as one box."

#### Scenario: Leaving a shared box

- **WHEN** the curator changes the function of a unit in a box shared by 4 models
- **THEN** the dialog says "This unit will no longer be shared with 3 models:" and lists their titles

#### Scenario: Adding a unit again

- **WHEN** the curator adds a unit with the enabler and function of one the model has
- **THEN** the dialog says that the model already has it, and saving is still possible

### Requirement: Delete a unit or molecule

The system SHALL ask before deleting, naming the unit and the model, and saying how many relations
go with it. When the model has copies of the unit, it SHALL say which one will be deleted.

#### Scenario: Delete one unit of a shared box

- **WHEN** the curator deletes a unit from one model of a box shared by 3
- **THEN** the other two models are unchanged and the box says "2 models"

#### Scenario: Delete a copy

- **WHEN** the curator clicks **Delete** next to the second copy of GNB5
- **THEN** the dialog says "Only copy 2 will be deleted (Inputs: RGS11 Hsap)."
