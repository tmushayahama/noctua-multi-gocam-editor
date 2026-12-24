## MODIFIED Requirements

### Requirement: Colors

The system SHALL offer three ways to color boxes, under "Color boxes by" in the key: "Default"; "Shared", where
shared and single boxes have two different colors; and "Model", where a box has the color of its model, or a part
for each of its models. The list of models SHALL always show each model's color.

#### Scenario: Color by model

- **WHEN** the curator chooses "Model" and a box is shared by two models
- **THEN** the box has two parts, in the colors shown next to those models

### Requirement: Shared boxes only

The system SHALL offer "Shared only" in the key, off by default, which leaves out everything that comes
from a single model and the arrows to it.

#### Scenario: Turn on

- **WHEN** the curator turns on "Shared only"
- **THEN** only boxes and joined molecules of two or more models are drawn, with the arrows between
  them

### Requirement: Readable when zoomed out

The system SHALL replace the text of boxes and molecules by their name in large letters, and leave out
arrow labels, when the view is zoomed out below 40%. The name of a gene MUST NOT be broken over two lines. Lines
SHALL NOT get thinner than they can be seen.

#### Scenario: Whole graph in view

- **WHEN** 16 models are opened and the whole graph is in view
- **THEN** the names in the boxes can be read

#### Scenario: Long gene name

- **WHEN** the view is at 30%
- **THEN** "CACNA1F" is on one line in its box

### Requirement: Turn links and near-misses off

The system SHALL offer "Chemical links" and "Near-misses" in the key, both on by default.

#### Scenario: No chemical links

- **WHEN** the curator turns off "Chemical links"
- **THEN** their nodes and lines are gone, and nothing else is

## ADDED Requirements

### Requirement: Key

When a model is open, the system SHALL show a "Key" that says what the shapes, colors, beads, lines and dashed
outlines of the graph mean. The curator SHALL be able to close and open it. In a low window it SHALL start closed.

#### Scenario: Inhibition

- **WHEN** the curator looks for what a line with a bar at its end means
- **THEN** the key shows that line next to "Inhibits"

### Requirement: Overview

When nothing is selected, the system SHALL say how many of the units are in more than one model, and list the
shared units under "Where models meet", those in the most models first, at most 12. Clicking one SHALL select its
box and bring it into view.

#### Scenario: Vision models

- **WHEN** the 41 vision models are open and nothing is selected
- **THEN** the panel says "38 of 63 units are in more than one model"

### Requirement: Zoom buttons

The system SHALL have buttons "Zoom out", "Zoom in" and "Fit to window", and show the size of the graph in percent.
"Fit to window" SHALL bring the whole graph into the part of the page that no panel covers. The other two SHALL
zoom at the middle of that part.

#### Scenario: Fit

- **WHEN** the curator clicks "Fit to window"
- **THEN** every box can be seen, and none is under a panel
