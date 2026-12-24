# join-options Specification

## Purpose
Let a curator make the join rule stricter, so units that differ in something they care about are drawn
apart, and share exactly that graph with someone else.

## Requirements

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

### Requirement: Joining molecules

The system SHALL offer "Join molecules", off by default. When it is on, molecules SHALL be drawn as one circle when
they are the same chemical at the same location, inside or outside the cell, and have the same arrows to the same
boxes. Molecules with no location MUST stay separate.

#### Scenario: Same molecule in the cytosol

- **WHEN** the option is on and two models each have cytosolic cGMP as input of the same shared box
- **THEN** one cGMP circle is drawn, marked "2 models"

#### Scenario: Synaptic cleft

- **WHEN** the option is on and two models each have glutamate in the synaptic cleft activating the same shared box
- **THEN** one glutamate circle is drawn

### Requirement: Options apply at once and are shared

The system SHALL redraw the graph when an option changes, without reading any model again, and SHALL
keep the options in the page address.

#### Scenario: Shared link

- **WHEN** the curator turns on "Same location" and sends the page address to someone else
- **THEN** that person sees the graph with "Same location" on

### Requirement: Choose what has to match

The system SHALL let the curator choose, under "Units join when they have the same enabler and:", one
of "Function", "Process" and "Function and process". "Function" SHALL be the default. The other join
options SHALL apply on top of the choice.

#### Scenario: Join on function

- **WHEN** two models have a unit with the same enabler and function and different processes, and the
  curator has chosen nothing
- **THEN** one box is drawn for both, and it lists both processes

#### Scenario: Shared link

- **WHEN** the curator chooses "Process" and sends the page address to someone else
- **THEN** that person sees the graph joined on process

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
