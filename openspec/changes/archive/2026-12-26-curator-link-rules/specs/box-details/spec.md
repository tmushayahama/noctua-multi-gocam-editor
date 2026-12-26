# box-details Specification

## MODIFIED Requirements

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
