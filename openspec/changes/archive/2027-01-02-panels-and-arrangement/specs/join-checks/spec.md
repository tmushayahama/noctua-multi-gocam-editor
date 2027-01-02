## ADDED Requirements

### Requirement: Other forms of common chemicals

The system SHALL list a common chemical, such as ATP or NAD(+), that a model gives in another form than the one in GO's
list, with the reason "Other form of a common chemical", its ID and the ID in that list.

#### Scenario: Coenzyme A

- **WHEN** a model has coenzyme A as CHEBI:15346
- **THEN** it is listed with "Other form of a common chemical: CHEBI:15346, the GO list has CHEBI:57287"
