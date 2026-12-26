# near-misses Specification

## MODIFIED Requirements

### Requirement: Show near-misses

The system SHALL draw a dashed line, with what differs, between boxes that have the same enabler, function and
species but are apart. Each box SHALL be connected to the one it differs least from, so a group of boxes is
connected without a line for every pair. The lines MUST NOT affect where things are drawn.

#### Scenario: Same location

- **WHEN** "Same location" splits a box in two
- **THEN** a line between the two says "Location differs"

#### Scenario: Default options

- **WHEN** units join on function and no option is on
- **THEN** there are no near-misses between units

## ADDED Requirements

### Requirement: Chemicals whose cell type is unclear

When a molecule is not linked because it could be in several cell types, the system SHALL draw a dashed line with "Cell
type unclear" from it to one molecule in each. When the line is clicked, the panel SHALL say why there is no link, and
where each of the two is.

#### Scenario: Rod or cone

- **WHEN** one model makes a chemical in rod cells, another uses it in cone cells, and a third uses it and gives no cell
  type
- **THEN** the third is not linked, and a line "Cell type unclear" goes from it to the first
