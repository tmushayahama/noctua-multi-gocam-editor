# near-misses Specification

## Purpose

Show what almost joined and why, and let a curator join or split boxes in the drawing.

## Requirements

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

### Requirement: Explain a near-miss

When a near-miss is clicked, or its two boxes are selected, the system SHALL show why they are apart, the
models of each box, and the terms of each box for every field in which they differ. Each field SHALL say
"Keeps them apart" when the join options look at it, and "Ignored" when they don't.

#### Scenario: Two differences

- **WHEN** only "Same location" is on, and two boxes differ in location and process
- **THEN** location says "Keeps them apart" and process says "Ignored"

### Requirement: Treat as same

The system SHALL offer "Treat as same (this view only)" for a near-miss, which draws the two as one box, and
say that it does not change the models. For a logged-in curator "Change a term" SHALL be offered next to it.

#### Scenario: One pair

- **WHEN** the curator treats two boxes as the same
- **THEN** they become one box, the rest stays in place, and nothing is saved to Noctua

### Requirement: Split a box

The system SHALL offer "Split this box (this view only)" for a box of units that models share. It SHALL become
a box per model, with near-misses that say "Split by hand". A box that was joined by hand SHALL become what it
was before.

#### Scenario: Shared by two models

- **WHEN** the curator splits a box shared by two models
- **THEN** two boxes are drawn, and nothing is saved to Noctua

### Requirement: Undo what was done by hand

While units are joined or split by hand, "Join options" SHALL say so and offer "Undo" for all of it. It MUST
NOT be part of the page address.

#### Scenario: Undo

- **WHEN** the curator clicks "Undo"
- **THEN** the boxes are what the join options give

### Requirement: Chemicals whose cell type is unclear

When a molecule is not linked because it could be in several cell types, the system SHALL draw a dashed line with "Cell
type unclear" from it to one molecule in each. When the line is clicked, the panel SHALL say why there is no link, and
where each of the two is.

#### Scenario: Rod or cone

- **WHEN** one model makes a chemical in rod cells, another uses it in cone cells, and a third uses it and gives no cell
  type
- **THEN** the third is not linked, and a line "Cell type unclear" goes from it to the first
