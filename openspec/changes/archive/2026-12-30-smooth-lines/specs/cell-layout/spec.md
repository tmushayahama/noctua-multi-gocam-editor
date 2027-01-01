## ADDED Requirements

### Requirement: Cells in rows

In "Cell types" the system SHALL put the cells in the order of the flow, in as many rows as fill the page best. Every
second row SHALL go from right to left, so that what follows each other stays close.

#### Scenario: Five cell types

- **WHEN** the curator chooses "Cell types" for models with five cell types that follow each other
- **THEN** they are in two rows, and not in one long strip
