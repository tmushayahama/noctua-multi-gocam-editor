## MODIFIED Requirements

### Requirement: Details of the selected box

The system SHALL show the details of a box or molecule in a panel when it is clicked: its models by
title and color, and for each of enabler, complex components, function, process, happens during, location, cell
type, anatomy, inputs, outputs and other terms, every term. A term that not all of the models give SHALL show
which of them do and how many, for example "(4 of 12)". A field no model gives SHALL be left out, except cell
type, which SHALL say "None given".

#### Scenario: Shared box

- **WHEN** the curator clicks a box marked "8 models"
- **THEN** the panel lists the 8 models by title, and the terms

#### Scenario: Given by some

- **WHEN** 4 of the 12 models of a box give CNGA1 as a component
- **THEN** CNGA1 has "(4 of 12)" next to it, with the colors of those 4 models

#### Scenario: Nothing selected

- **WHEN** nothing is selected
- **THEN** the panel says "Click a box or an arrow to see the models behind it. Shift and click selects several."

#### Scenario: Several selected

- **WHEN** three boxes are selected
- **THEN** the panel lists them by name, and clicking a name shows its details
