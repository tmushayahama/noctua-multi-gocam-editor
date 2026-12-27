# box-details Specification

## Purpose
Show a curator which models are behind a box, what each of them says, the evidence for it, and where
they disagree.

## Requirements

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

### Requirement: Disagreements are marked

The system SHALL mark a field "Models differ" when the models behind the box do not all give the same
terms for it, and "Copies differ" when only the copies inside the models do. For a complex that models share, "Complex
components" SHALL be marked "Parts not listed" when one of them gives no parts, and else "Parts differ" when they give
different ones. A function that is the most general term SHALL be marked "Function unknown".

#### Scenario: Different components

- **WHEN** one model's complex is CNGA1 and CNGB1 and another's is CNGA3 and CNGB3
- **THEN** "Complex components" is marked "Parts differ" and each component shows which models give it

#### Scenario: Same copies in both models

- **WHEN** two models each have GNB5 once with RGS7 and once with RGS11 as input
- **THEN** "Inputs" is marked "Copies differ"

### Requirement: Evidence by model

The system SHALL show, for each term and model, the evidence for it: the evidence type, the reference
and the "with" value, or "No evidence". PubMed and DOI references SHALL be links.

#### Scenario: Different papers

- **WHEN** two models give the same process based on different papers
- **THEN** the curator can open the process and see each model with its own reference

### Requirement: Open a model in the Visual Pathway Editor

The system SHALL link each model in the panel to that model in the Visual Pathway Editor, in a new tab.

#### Scenario: Follow the link

- **WHEN** the curator clicks "Open in Visual Pathway Editor" next to a model
- **THEN** the editor opens with that model

### Requirement: Copies in the details

When a model has a unit more than once, the system SHALL list its copies under the title of the model,
numbered, each with the terms that set it apart from the others. A model with copies SHALL count once.

#### Scenario: GNB5 twice

- **WHEN** a model has GNB5 twice, once with RGS7 and once with RGS11 as input
- **THEN** its title is followed by "Copy 1 Inputs: RGS7 Hsap" and "Copy 2 Inputs: RGS11 Hsap"
