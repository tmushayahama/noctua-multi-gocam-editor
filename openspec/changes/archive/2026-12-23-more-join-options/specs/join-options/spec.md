# Spec Delta

## MODIFIED Requirements

### Requirement: Stricter matching

The system SHALL offer these under "Join options", all off by default: "Same cell type", "Same anatomy",
"Same location", "Same complex components", "Same "happens during"", "Same inputs", "Same outputs" and
"Same downstream units". When one is on, units SHALL join only if they also have the same terms for it. Two
units that both have none SHALL count as the same.

#### Scenario: Rod and cone

- **WHEN** a box joins units of a rod cell and a cone cell and the curator turns on "Same cell type"
- **THEN** it becomes one box per cell type

#### Scenario: Missing in one

- **WHEN** "Same cell type" is on and only one of two matching units has a cell type
- **THEN** they are not joined

#### Scenario: Different phases

- **WHEN** units join on process, and two units differ only in what they happen during
- **THEN** they are joined, unless "Same "happens during"" is on

## ADDED Requirements

### Requirement: Same downstream units

With "Same downstream units" on, units SHALL join only when they have the same relations to units with the
same enabler and function. Molecules MUST NOT count.

#### Scenario: Another target

- **WHEN** the option is on, and a unit directly activates PDE6 in one model and nothing in another
- **THEN** two boxes are drawn

### Requirement: What each choice gives

The system SHALL say in "Join options" how many shared boxes there are now, and show next to each choice
about units how many there would be after a click. Molecules MUST NOT be counted.

#### Scenario: Before turning on an option

- **WHEN** the 41 vision models are open and the curator opens "Join options"
- **THEN** it says "38 shared boxes now", and "Same cell type" has the number 28

#### Scenario: Cell type layout

- **WHEN** the layout is "Cell types", which always keeps cell types apart
- **THEN** "Same cell type" is on, can't be changed and has no number

### Requirement: Presets

The system SHALL offer "Default" and "PomBase-like" in "Join options", and mark the one that is in use.
"PomBase-like" SHALL join on function and process and turn on "Same location", "Same "happens during"",
"Same inputs" and "Same outputs". "Default" SHALL undo every choice.

#### Scenario: PomBase-like

- **WHEN** the curator clicks "PomBase-like"
- **THEN** exactly those options are on, and the page address has them
