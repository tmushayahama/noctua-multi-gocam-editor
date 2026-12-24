# Spec Delta

## MODIFIED Requirements

### Requirement: Details of the selected box

The system SHALL show the details of a box or molecule in a panel when it is clicked: its models by
title, and for each of enabler, complex components, function, process, happens during, location, cell type,
anatomy, inputs, outputs and other terms, every term with the models that give it. A field no model gives
SHALL be left out, except cell type, which SHALL say "None given".

#### Scenario: Shared box

- **WHEN** the curator clicks a box marked "8 models"
- **THEN** the panel lists the 8 models by title and the terms with the number of models giving each

#### Scenario: Nothing selected

- **WHEN** nothing is selected
- **THEN** the panel says "Click a box or an arrow to see the models behind it."

#### Scenario: Several selected

- **WHEN** three boxes are selected
- **THEN** the panel lists them by name, and clicking a name shows its details
