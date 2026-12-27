# joined-graph Specification

## MODIFIED Requirements

### Requirement: Species never mix

The system SHALL NOT join units of models of different species. This matters for enablers that species
share, such as the GO term of a complex. A model can give two species, such as a human and a microbe. When all models
have one species in common, that one SHALL count. When only one of the models states its species, such units MUST
stay apart too.

#### Scenario: Human and mouse complex

- **WHEN** a human and a mouse model both have the CNG channel complex with the same function
- **THEN** two boxes are drawn

#### Scenario: Human with a microbe

- **WHEN** a human model, and one of a human and a microbe, both have the same complex with the same function
- **THEN** one box is drawn
