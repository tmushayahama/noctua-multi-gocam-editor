# joined-graph Specification

## Purpose
Draw the open GO-CAM models as one graph, with the steps they have in common drawn once, so a curator
can see how the models connect.

## Requirements

### Requirement: Matching units are one box

The system SHALL draw units from different models as one box when they have the same enabler and the same molecular function, unless the curator chooses another match. Terms match when their IDs and any "NOT" are the same, and processes also need the same relation. Everything else, including the process, MUST NOT affect the match unless a join option says so. A "NOT" function MUST NOT join one without "NOT", whatever the match.

#### Scenario: Same step in two models

- **WHEN** two open models each have a unit with the same enabler and function
- **THEN** one box is drawn for both, and it lists the processes of both

#### Scenario: Broader and narrower function

- **WHEN** two units have the same enabler, and their functions are "G protein-coupled receptor kinase activity" and "rhodopsin kinase activity"
- **THEN** two boxes are drawn

#### Scenario: Different cell types

- **WHEN** no join option is on, and two matching units are in a rod cell and a cone cell
- **THEN** one box is drawn for both

#### Scenario: A NOT function

- **WHEN** two units match except that one function is "NOT"
- **THEN** two boxes are drawn

#### Scenario: A NOT process

- **WHEN** units join on process, and two units match except that one process is "NOT"
- **THEN** two boxes are drawn

### Requirement: Units with something missing are not joined

The system SHALL draw a unit as its own box when it has no enabler, or lacks a term that has to match.

#### Scenario: No process

- **WHEN** units join on process, and two units have the same enabler and no process
- **THEN** two boxes are drawn

### Requirement: Shared boxes are marked

In every layout, a box for a unit SHALL have a bead in the color of each of its models. The system SHALL show the
number of models on a box that more than one model shares, for example "8 models". When a model has the unit more
than once, the box SHALL also show the most copies in one model, for example "×2". A box for a single unit SHALL
have no such number.

#### Scenario: Shared by eight

- **WHEN** eight open models have the same unit
- **THEN** its box says "8 models" and has eight beads

#### Scenario: Twice in two models

- **WHEN** two open models each have the same unit twice
- **THEN** its box says "2 models, ×2"

#### Scenario: Copies in one model

- **WHEN** only one open model has a unit, and has it twice
- **THEN** its box says "×2" and does not count as shared

### Requirement: A box shows the terms of all its models

The system SHALL show the enabler as the heading of a box and list its function and other terms with
their relations. When the models behind a box differ, the terms of all of them SHALL be listed, each
once. A term annotated with "NOT" SHALL be shown with "NOT" in front.

#### Scenario: Rod and cone

- **WHEN** a box joins a unit in a rod cell with one in a cone cell
- **THEN** both cell types are listed in the box

### Requirement: Arrows from all models

The system SHALL draw every relation between two units, or between a unit and a molecule, from every
open model, labeled with the relation's name, or its ID when Noctua gives no name. The same relation
between the same two boxes SHALL be drawn once, and one between two copies as a loop on their box. An
input SHALL be drawn from the molecule to the unit and labeled "input of".

#### Scenario: Two models with the same arrow

- **WHEN** two models both say that one shared unit directly positively regulates another
- **THEN** one arrow is drawn between the two boxes

#### Scenario: Unfamiliar relation

- **WHEN** a model uses a relation that has no look of its own, or one the app doesn't know
- **THEN** the arrow is drawn in the color of "Other relation" with its name

#### Scenario: Inhibition

- **WHEN** a model says that one unit directly negatively regulates another
- **THEN** the line between them is red and ends in a bar at the second one

#### Scenario: Between two copies

- **WHEN** one copy of a unit directly positively regulates the other
- **THEN** a loop is drawn on their box, and its details say which copy it goes from and to

### Requirement: Molecules are separate

The system SHALL draw each molecule of each model as its own circle, unless "Join molecules" is on, showing its name and, when the model gives one, its location.

#### Scenario: Same molecule in two models

- **WHEN** the option is off and two models each have cGMP as an input of the same shared unit
- **THEN** two cGMP circles are drawn

### Requirement: Drawing follows the list of models

The system SHALL redraw the graph when a model is added or removed or an option or layout is changed, once every model has
loaded or failed, and SHALL show "Loading models..." until then. A model that could not be opened SHALL be left out. Each
redraw SHALL arrange the graph again, or the way the curator had arranged it.

#### Scenario: One model fails

- **WHEN** three models are opened and one can't be
- **THEN** the other two are drawn

#### Scenario: Removing a model

- **WHEN** the curator removes a model
- **THEN** units only it had disappear, and boxes it shared have one model fewer

### Requirement: Moving around the graph

The system SHALL zoom at the pointer when the curator scrolls, at the same speed in every drawing. It SHALL let them move
the view by dragging anything empty, and drag boxes and molecules. The inside of a model or cell box moves that box,
unless the box is large enough to fill the view. Then it moves the view. "Fit to window" SHALL bring the whole graph into
view. Dragging MUST NOT change any model.

#### Scenario: Drag a box

- **WHEN** the curator drags a box
- **THEN** the box moves, its lines follow as smooth curves, the other lines stay, and nothing is saved to Noctua

#### Scenario: Scroll

- **WHEN** the curator scrolls up over a box
- **THEN** the graph gets larger, and that box stays under the pointer

#### Scenario: Move the view from inside a model

- **WHEN** the curator has zoomed in until the box of a model fills the view, and drags an empty place in it
- **THEN** the whole view moves, and the model stays where it is in the graph

### Requirement: Copies of a unit are one box

The system SHALL draw units of the same model as one box when they match, as it does units of different
models. Two units of one model with different functions MUST stay apart, also when units join on process.
Then a unit of another model SHALL join the one with the same function, if there is one.

#### Scenario: Two matching units in one model

- **WHEN** one model has two matching units and another model has one
- **THEN** one box is drawn for all three

#### Scenario: Two functions in the same process

- **WHEN** units join on process, and two models each have the G-protein beta/gamma complex twice in the
  same process, once with "signaling receptor complex adaptor activity" and once with "ion channel
  regulator activity"
- **THEN** two boxes are drawn, one for each function, and both are shared by the two models

### Requirement: Species never mix

The system SHALL NOT join units of models of different species. This matters for enablers that species
share, such as the GO term of a complex. A model can give two species, such as a human and a microbe. When all models
have one species in common, that one SHALL count. When only one of the models states its species, such units MUST
stay apart too.

#### Scenario: Human and mouse complex

- **WHEN** a human and a mouse model both have the CNG channel complex with the same function
- **THEN** two boxes are drawn

#### Scenario: Human with a microbe

- **WHEN** a human model, and one of a human and a microbe, both have the same complex with the same function
- **THEN** one box is drawn

### Requirement: Looks of relations

A relation SHALL look as in the GO-CAM viewer, which the Alliance pathway preview shows, in every viewer and in the
preview of a model. A dotted line MUST NOT be used for a relation: it is for what the app works out itself.

#### Scenario: Each relation

- **WHEN** a model has a relation of the first column
- **THEN** its line has the color, dashes and end of that row

| Relation | Color | Line | End |
| --- | --- | --- | --- |
| directly positively regulates, is small molecule activator of | green | solid | arrowhead |
| directly negatively regulates, is small molecule inhibitor of | red | solid | bar |
| indirectly positively regulates, positively regulates | green | dashed | arrowhead |
| indirectly negatively regulates, negatively regulates | red | dashed | bar |
| provides input for | purple | solid | arrowhead and circle |
| removes input for | light red | solid | square |
| input of | blue | solid | circle |
| has output | pink | solid | circle |
| immediately constitutively upstream of | light green | solid | circle |
| causally upstream of (or within), positive effect | light green | dashed | arrowhead |
| causally upstream of (or within), negative effect | light red | dashed | bar |
| any other | gray | solid | arrowhead |

#### Scenario: Indirect

- **WHEN** a model says that one unit indirectly positively regulates another
- **THEN** the line between them is green and dashed, and ends in an arrowhead at the second one

#### Scenario: Input and output

- **WHEN** a unit has cGMP as an input and GMP as an output
- **THEN** the line from cGMP is blue, the line to GMP is pink, and both end in a circle

#### Scenario: Worked out by the app

- **WHEN** a chemical made in one model is used in another
- **THEN** the lines of that link are dotted

### Requirement: Smooth lines

In "Boxes" the system SHALL draw every line between two boxes as one smooth curve, without corners. It SHALL stay out of
units and molecules it doesn't belong to, unless the way around is much longer. Ends of lines SHALL be next to each other,
not on each other, when the side of the box has room.

#### Scenario: Five models

- **WHEN** the curator opens five models that share units
- **THEN** all lines are curves, and few of them pass behind a box

#### Scenario: Very many boxes

- **WHEN** the curator opens all 41 vision models
- **THEN** the lines are curves too, and the graph appears without a long wait

### Requirement: Names of relations and titles

The name of a relation SHALL be on its line, where it covers no box, title or other name if there is such a place. Lines
between the same two boxes SHALL run side by side, each with its own name. No line SHALL run over the name of a relation
or the title of a model or cell box. This goes for "Cards", "Boxes" and "Cell drawing", and for exported pictures.

#### Scenario: Two relations between the same units

- **WHEN** RHO directly positively regulates GNAT1, and a protein link joins them too
- **THEN** there are two lines beside each other, and both names can be read

#### Scenario: A line across a title

- **WHEN** a line crosses the title of a model box
- **THEN** the title is drawn over the line
