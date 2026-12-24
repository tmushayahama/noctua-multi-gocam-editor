# Spec Delta

## ADDED Requirements

### Requirement: Relations of copies

When the chosen model has copies of a unit, the system SHALL let the curator choose which copy the
relation goes from or to. For a single selected box with copies it SHALL offer **Add relation between
copies**. The details of an arrow SHALL say which copy each relation goes from and to.

#### Scenario: From one of two copies

- **WHEN** the curator adds a relation from GNB5, which the model has twice, and chooses copy 2
- **THEN** the relation is saved from copy 2, and copy 1 is unchanged

#### Scenario: Between copies

- **WHEN** the curator selects only the GNB5 box and clicks **Add relation between copies**
- **THEN** the dialog has copy 1 and copy 2 as the two ends, and never the same copy twice
