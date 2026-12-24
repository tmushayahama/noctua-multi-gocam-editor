# graph-tools Specification

## Purpose
Help a curator find their way around a graph of tens of models: search, color, highlight, filter,
select and export.

## Requirements

### Requirement: Search

The system SHALL list every box and molecule with a name, term or ID that contains the text typed in
"Search genes and terms", ignoring case. Clicking a result SHALL select it and bring it into view. When
nothing matches the list SHALL say "Nothing found."

#### Scenario: Search a gene

- **WHEN** the curator types "gnb5"
- **THEN** every box with GNB5 as enabler, component or other term is listed

### Requirement: Colors

The system SHALL offer three ways to color boxes: "Default"; "Shared", where shared and single boxes
have two different colors; and "Model", where a box has the color of its model, or a stripe for each of
its models. With "Model", the list of models SHALL show each model's color.

#### Scenario: Color by model

- **WHEN** the curator chooses "Model" and a box is shared by two models
- **THEN** the box has two stripes, in the colors shown next to those models

### Requirement: Highlight one model

The system SHALL let the curator highlight a model in the list, fading every box, molecule and arrow
that is not in it. Clicking again SHALL end it.

#### Scenario: Highlight

- **WHEN** the curator highlights a model
- **THEN** only what is in that model keeps its full color

### Requirement: Shared boxes only

The system SHALL offer "Shared only" under "Show", off by default, which leaves out everything that comes
from a single model and the arrows to it.

#### Scenario: Turn on

- **WHEN** the curator turns on "Shared only"
- **THEN** only boxes and joined molecules of two or more models are drawn, with the arrows between
  them

### Requirement: Readable when zoomed out

The system SHALL replace the text of boxes and molecules by their name in large letters, and leave out
arrow labels, when the view is zoomed out below 40%.

#### Scenario: Whole graph in view

- **WHEN** 16 models are opened and the whole graph is in view
- **THEN** the names in the boxes can be read

### Requirement: Select several boxes

The system SHALL select a box when it is clicked, add it to or remove it from the selection with
Shift+click, and select every box in a rectangle drawn with Shift+drag on the background. Clicking the
background SHALL clear the selection. Dragging a selected box SHALL move all selected boxes.

#### Scenario: Rectangle

- **WHEN** the curator holds Shift and drags a rectangle around three boxes
- **THEN** the three boxes are selected

### Requirement: Export a picture

The system SHALL save the whole graph as a picture with "Export", with the full text of the boxes whatever
the zoom: as PNG, at most 8,000 pixels wide or high, or as SVG.

#### Scenario: Export while zoomed in

- **WHEN** the curator has zoomed in on one box and exports a PNG or SVG
- **THEN** the file contains the whole graph

### Requirement: Hide models

The system SHALL let the curator hide a model in the list without closing it, and show it again. In every
layout, the graph, the join options, the checks and the dialogs SHALL work as if a hidden model were closed.
The list SHALL say "Hidden" for it, and the page address MUST keep it.

#### Scenario: Hide one of three

- **WHEN** the curator hides one of three open models
- **THEN** its units are gone, and boxes it shared count one model less

### Requirement: Turn links and near-misses off

The system SHALL offer "Chemical links" and "Near-misses" under "Show", both on by default.

#### Scenario: No chemical links

- **WHEN** the curator turns off "Chemical links"
- **THEN** their nodes and lines are gone, and nothing else is

### Requirement: Hide unconnected models

The system SHALL offer "Hide unconnected models", off by default. When it is on, models without a shared box
SHALL be left out of the graph, and the list SHALL say "Hidden, not connected" for them. A model with a
chemical link SHALL stay, unless chemical links are turned off.

#### Scenario: One model without a link

- **WHEN** four models are open, one of them is not connected, and the curator turns it on
- **THEN** three models are drawn

#### Scenario: Stricter rule

- **WHEN** it is on, chemical links are off, and a join option leaves nothing shared
- **THEN** no model is drawn, and the list says why

### Requirement: Export the shared boxes

The system SHALL save the shared boxes of units as a tab-separated table, with a row for each: its enabler,
function, process, location and cell type by name and ID, and the number, IDs and titles of its models. When
nothing is shared, this MUST NOT be offered.

#### Scenario: Vision models

- **WHEN** the 41 vision models are open and the curator exports the table
- **THEN** it has 38 rows below the header

### Requirement: Export the joined graph

The system SHALL save the graph as JSON: the join rule, the models, the boxes with their units and terms, the
relations and the chemical links, each with the models it comes from. The file SHALL say that it is for
reading only and is not a GO-CAM model. It MUST NOT contain the login of the curator.

#### Scenario: Hidden model

- **WHEN** one of three models is hidden and the curator exports the joined graph
- **THEN** the file has two models
