# Spec Delta

## ADDED Requirements

### Requirement: Copies in the details

When a model has a unit more than once, the system SHALL list its copies under the title of the model,
numbered, each with the terms that set it apart from the others. A model with copies SHALL count once.

#### Scenario: GNB5 twice

- **WHEN** a model has GNB5 twice, once with RGS7 and once with RGS11 as input
- **THEN** its title is followed by "Copy 1 Inputs: RGS7 Hsap" and "Copy 2 Inputs: RGS11 Hsap"

## MODIFIED Requirements

### Requirement: Disagreements are marked

The system SHALL mark a field "Models differ" when the models behind the box do not all give the same
terms for it, and "Copies differ" when only the copies inside the models do.

#### Scenario: Different components

- **WHEN** one model's complex is CNGA1 and CNGB1 and another's is CNGA3 and CNGB3
- **THEN** "Complex components" is marked "Models differ" and each component shows which models give it

#### Scenario: Same copies in both models

- **WHEN** two models each have GNB5 once with RGS7 and once with RGS11 as input
- **THEN** "Inputs" is marked "Copies differ"
