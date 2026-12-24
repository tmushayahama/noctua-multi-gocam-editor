# Spec Delta

## MODIFIED Requirements

### Requirement: A box per cell type

The system SHALL offer the layouts "Flow", "Cell types" and "Models". In "Cell types", units SHALL be drawn
inside a box for their cell type, and inside that in a box for their location. A cell type that is part
of another SHALL have its own box, named for example "ON-bipolar cell, part of cone retinal bipolar
cell". The layout SHALL be part of the page address.

#### Scenario: Switch layout

- **WHEN** the curator chooses "Cell types" for the 16 rod and cone models
- **THEN** there is a box for rod cells and a box for cone cells, with the units inside
