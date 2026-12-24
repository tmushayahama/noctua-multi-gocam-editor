# Spec Delta

## MODIFIED Requirements

### Requirement: Units of different cell types are apart

The system SHALL keep units of different cell types apart in the "Cell types" layout, as if "Same cell
type" were on, and SHALL show that option as on and locked. This also goes for units that the curator treats
as the same. The system MUST NOT show near-misses between cell types in this layout.

#### Scenario: Box shared by rod and cone

- **WHEN** a box joins rod and cone units in "Flow" and the curator chooses "Cell types"
- **THEN** there is one box in the rod cell and one in the cone cell

#### Scenario: Joined by hand

- **WHEN** the curator treats a rod and a cone unit as the same in "Flow" and chooses "Cell types"
- **THEN** they are two boxes, and one again back in "Flow"
