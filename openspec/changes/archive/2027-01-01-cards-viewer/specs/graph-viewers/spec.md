## MODIFIED Requirements

### Requirement: Viewers

The system SHALL offer the viewers "Cards", "Boxes", "Network", "Table" and "Cell drawing" of the same graph, and show
"Cards" first. The viewer SHALL be part of the page address. What is selected, highlighted, hidden and joined SHALL stay
the same when the viewer changes.

#### Scenario: Change the viewer

- **WHEN** a curator selects a box and chooses "Cell drawing"
- **THEN** the same unit is selected in the cell drawing, and its details stay open

#### Scenario: Many models

- **WHEN** more than 12 models are shown in "Cards", "Boxes" or "Cell drawing", each in its own box
- **THEN** the page offers the network, and that offer can be closed

#### Scenario: Shared link

- **WHEN** a curator opens a link made while "Network" was shown
- **THEN** the network is shown

## ADDED Requirements

### Requirement: Cards

In "Cards" the system SHALL draw a unit as a plain box in the colors of "Boxes", which shows more the closer it is: its
name; then also its function and models; then every term with its relation. The box SHALL keep its size and place. A unit
that is looked up SHALL be shown close enough to read its terms.

#### Scenario: Zoom in

- **WHEN** a curator zooms in on GNAO1 from 30% to 130%
- **THEN** its box first says "GNAO1", then also "G protein activity", and then every term, such as "occurs in plasma
  membrane"

#### Scenario: Export

- **WHEN** a curator exports the picture while only names are shown
- **THEN** the boxes in the file have every term
