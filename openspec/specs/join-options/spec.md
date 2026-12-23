# join-options Specification

## Purpose
Let a curator make the join rule stricter, so units that differ in something they care about are drawn
apart, and share exactly that graph with someone else.

## Requirements

### Requirement: Stricter matching

The system SHALL offer these under "Join options", all off by default: "Same cell type", "Same complex
components", "Same location" and "Same inputs and outputs". When one is on, units SHALL join only if
they also have the same terms for it. Two units that both have none SHALL count as the same.

#### Scenario: Rod and cone

- **WHEN** a box joins units of a rod cell and a cone cell and the curator turns on "Same cell type"
- **THEN** it becomes one box per cell type

#### Scenario: Missing in one

- **WHEN** "Same cell type" is on and only one of two matching units has a cell type
- **THEN** they are not joined

### Requirement: Joining molecules

The system SHALL offer "Join molecules inside the cell", off by default. When it is on, molecules of
different models SHALL be drawn as one circle when they are the same chemical at the same location and
have the same arrows to the same boxes. Molecules outside the cell, or with no location, MUST stay
separate.

#### Scenario: Same molecule in the cytosol

- **WHEN** the option is on and two models each have cytosolic cGMP as input of the same shared box
- **THEN** one cGMP circle is drawn, marked "2 models"

#### Scenario: Synaptic cleft

- **WHEN** the option is on and two models each have glutamate in the synaptic cleft
- **THEN** two glutamate circles are drawn

### Requirement: Options apply at once and are shared

The system SHALL redraw the graph when an option changes, without reading any model again, and SHALL
keep the options in the page address.

#### Scenario: Shared link

- **WHEN** the curator turns on "Same location" and sends the page address to someone else
- **THEN** that person sees the graph with "Same location" on

### Requirement: Choose what has to match

The system SHALL let the curator choose, under "Units join when they have the same enabler and:", one
of "Process", "Function" and "Function and process". "Process" SHALL be the default. The other join
options SHALL apply on top of the choice.

#### Scenario: Join on function

- **WHEN** two models have a unit with the same enabler and function and different processes, and the
  curator chooses "Function"
- **THEN** one box is drawn for both, and it lists both processes

#### Scenario: Shared link

- **WHEN** the curator chooses "Function" and sends the page address to someone else
- **THEN** that person sees the graph joined on function
