# graph-tools Specification

## Purpose
Help a curator find their way around a graph of tens of models: search, color, highlight, filter,
select and export.

## Requirements

### Requirement: Search

The system SHALL list every box and molecule with a name, term or ID that contains the text typed in
"Find in graph", ignoring case. Clicking a result SHALL select it and bring it into view. When
nothing matches the list SHALL say "Nothing found."

#### Scenario: Search a gene

- **WHEN** the curator types "gnb5"
- **THEN** every box with GNB5 as enabler, component or other term is listed

### Requirement: Colors

The system SHALL offer ways to color boxes under "Color boxes by" in the key. In "Cell drawing": "Default"; "Shared",
where shared and single boxes have two different colors; and "Model", where a box has the color of its model, or a part
for each of its models. In the other viewers: "Shared", which is the default there, and "Model". The list of models SHALL
always show each model's color and number.

#### Scenario: Color by model

- **WHEN** the curator chooses "Model" and a box is shared by two models
- **THEN** the box has two parts, in the colors shown next to those models

### Requirement: Highlight one model

The system SHALL let the curator highlight a model in the list, fading every box, molecule and arrow
that is not in it. Clicking again, or closing the model, SHALL end it.

#### Scenario: Highlight

- **WHEN** the curator highlights a model
- **THEN** only what is in that model keeps its full color

#### Scenario: Another list

- **WHEN** a model is highlighted and the curator opens a list without it
- **THEN** nothing is faded

### Requirement: Shared boxes only

The system SHALL offer "Shared only" in the key, off by default, which leaves out everything that comes
from a single model and the arrows to it.

#### Scenario: Turn on

- **WHEN** the curator turns on "Shared only"
- **THEN** only boxes and joined molecules of two or more models are drawn, with the arrows between
  them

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

### Requirement: Select several boxes

The system SHALL select a box when it is clicked, add it to or remove it from the selection with
Shift+click, and select every box in a rectangle drawn with Shift+drag on the background, which includes the inside of model and cell boxes. Clicking the
background SHALL clear the selection. Dragging a selected box SHALL move all selected boxes.

#### Scenario: Rectangle

- **WHEN** the curator holds Shift and drags a rectangle around three boxes
- **THEN** the three boxes are selected

#### Scenario: Quick rectangle that ends on a box

- **WHEN** the curator draws a rectangle quickly and lets go on a box
- **THEN** that box is selected too

### Requirement: Export a picture

The system SHALL save the whole graph as a picture with "Export", with the full text of the boxes whatever
the zoom: as PNG, at most 8,000 pixels wide or high, or as SVG.

#### Scenario: Export while zoomed in

- **WHEN** the curator has zoomed in on one box and exports a PNG or SVG
- **THEN** the file contains the whole graph

### Requirement: Hide models

The system SHALL let the curator hide a model in the list without closing it, and show it again. In every
layout, the graph, the join options, the checks and the dialogs SHALL work as if a hidden model were closed.
The list SHALL say "Hidden" for it, and the page address MUST keep it. A model that is closed and opened again SHALL be
shown.

#### Scenario: Hide one of three

- **WHEN** the curator hides one of three open models
- **THEN** its units are gone, and boxes it shared count one model less

### Requirement: Turn links and near-misses off

The system SHALL offer "Chemical links", "Protein links" and "Near-misses" in the key, all on by default.

#### Scenario: No chemical links

- **WHEN** the curator turns off "Chemical links"
- **THEN** their nodes and lines are gone, and nothing else is

#### Scenario: No protein links

- **WHEN** the curator turns off "Protein links"
- **THEN** their lines are gone, and nothing else is

### Requirement: Hide unconnected models

The system SHALL offer "Hide unconnected models", off by default. When it is on, models without a shared box
SHALL be left out of the graph, and the list SHALL say "Hidden, not connected" for them. A model with a
chemical or protein link SHALL stay, unless that kind of link is turned off. So SHALL a model that is the only one.

#### Scenario: One model without a link

- **WHEN** four models are open, one of them is not connected, and the curator turns it on
- **THEN** three models are drawn

#### Scenario: Stricter rule

- **WHEN** it is on, chemical and protein links are off, and a join option leaves nothing shared
- **THEN** no model is drawn, and the list says why

#### Scenario: Only one left

- **WHEN** it is on and the curator closes all models but one
- **THEN** that model is drawn

### Requirement: Export the shared boxes

The system SHALL save the shared boxes of units as a tab-separated table, with a row for each: its enabler,
function, process, location and cell type by name and ID, and the number, IDs and titles of its models. When
nothing is shared, this MUST NOT be offered.

#### Scenario: Vision models

- **WHEN** the 41 vision models are open and the curator exports the table
- **THEN** it has 38 rows below the header

### Requirement: Export the joined graph

The system SHALL save the graph as JSON: the join rule, the models, the boxes with their units and terms, the
relations, and the chemical and protein links, each with the models it comes from. The file SHALL say that it is for
reading only and is not a GO-CAM model. It MUST NOT contain the login of the curator.

#### Scenario: Hidden model

- **WHEN** one of three models is hidden and the curator exports the joined graph
- **THEN** the file has two models

### Requirement: Key

When a model is open, the system SHALL show a "Key" that says what the shapes, colors, beads, lines and dashed
outlines of the graph mean. It SHALL list the relations of the open graph, and only those, in the order and nearly the
words of the legend of the GO-CAM viewer. With a long key, the list of models SHALL keep room for some models, and the
key SHALL scroll. The curator SHALL be able to close and open it. In a low window it SHALL start closed.

#### Scenario: Inhibition

- **WHEN** the curator looks for what a line with a bar at its end means
- **THEN** the key shows that line next to "Direct negative regulation"

#### Scenario: Only what is there

- **WHEN** no open model has the relation "removes input for"
- **THEN** the key doesn't list it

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

### Requirement: How the models connect

While nothing is selected, the system SHALL show for every two open models how many boxes they share, in a grid, stronger
gold for more. Two models with only chemical or protein links SHALL have a dotted cell with the number of links. With more
than 12 models it SHALL list the 10 pairs that share the most instead. Clicking a pair SHALL select what they share and
their links, and bring it into view.

#### Scenario: Two models that share four boxes

- **WHEN** the curator clicks the cell of the second and the third model, which says 4
- **THEN** the four boxes are selected and in view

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
