## MODIFIED Requirements

### Requirement: Readable when zoomed out

The system SHALL replace the text of boxes and molecules by their name in large letters, and leave out
arrow labels, when the view is zoomed out below 40%. In "Boxes", names that fit SHALL have the same size. The name of a
gene MUST NOT be broken over two lines. Lines SHALL NOT get thinner than they can be seen.

#### Scenario: Whole graph in view

- **WHEN** 16 models are opened and the whole graph is in view
- **THEN** the names in the boxes can be read

#### Scenario: Long gene name

- **WHEN** the view is at 30%
- **THEN** "CACNA1F" is on one line in its box

#### Scenario: Short chemical name

- **WHEN** the view is at 30% and a chemical link has a box for "cation"
- **THEN** the box shows "cation"
