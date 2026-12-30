## MODIFIED Requirements

### Requirement: Drawing protein links

The system SHALL draw a protein link as a dotted arrow. It SHALL be labeled "has input" from the unit that has the protein
as input to the box where the protein is active, and "part of complex" from the protein to the complex. Its color MUST
differ from relations, chemical links and near-misses.

#### Scenario: Vision models

- **WHEN** the 41 vision models are open
- **THEN** there are 6 lines "has input"

#### Scenario: Fission yeast models

- **WHEN** the four fission yeast models are open
- **THEN** there are 7 lines "has input" and 4 lines "part of complex"
