## ADDED Requirements

### Requirement: Point at a box

When the pointer rests on a box, molecule or line, the system SHALL keep it, its lines and what they lead to clear, and
fade the rest, until the pointer leaves it. This SHALL NOT happen while the pointer only passes, while the view moves or
zooms, or while the curator follows the flow or highlights a model.

#### Scenario: A box in a dense graph

- **WHEN** the curator points at GNAO1 for a moment
- **THEN** only GNAO1, its lines and the boxes at their other ends are clear

#### Scenario: A line

- **WHEN** the curator points at a line for a moment
- **THEN** only that line and its two boxes are clear

### Requirement: Hide unconnected units

The system SHALL offer "Hide unconnected units" in the key, off by default. When it is on, only units and molecules that
models share or that a chemical or protein link joins SHALL be drawn, and what a relation joins to those. With a single
model it SHALL leave out nothing.

#### Scenario: Next to a shared unit

- **WHEN** it is on, and a unit of one model regulates a shared unit
- **THEN** both are drawn, with the arrow between them

#### Scenario: Further away

- **WHEN** it is on, and a unit only has relations with units that are neither shared nor linked
- **THEN** it is not drawn
