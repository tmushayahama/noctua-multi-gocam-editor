# flow-tracing Specification

## Purpose

Says what leads to a unit or molecule, what it leads to, and how one leads to another, across all open models.

## Requirements

### Requirement: What leads to a box and what it leads to

For one selected box or molecule, the system SHALL show under "Follow the flow" how many boxes lead to it and how many it
leads to, through relations, chemical links and protein links of all open models. An input SHALL count as leading to the
unit that uses it. A chemical link SHALL only count between two models. Links turned off in the key MUST NOT count.

#### Scenario: Through another model

- **WHEN** GRM6 activates GNAO1 in one model, GNAO1 inhibits TRPM1 in another, and the curator selects GRM6
- **THEN** both count under "What it leads to"

#### Scenario: Nothing

- **WHEN** nothing leads to the selected box
- **THEN** "What leads here" says 0 and can't be chosen

### Requirement: Following the flow

When the curator chooses "What leads here" or "What it leads to", the system SHALL list those boxes with the number of
steps, the nearest first, the relation or link of the step and its models. It SHALL fade everything else and bring the
boxes into view. Clicking one in the list SHALL bring it into view and keep the list. Choosing the same again, or clearing
the selection, SHALL end it.

#### Scenario: Two steps away

- **WHEN** the curator chooses "What it leads to" for GRM6
- **THEN** TRPM1 is listed with 2 steps and "From GNAO1: directly negatively regulates"

#### Scenario: Another box

- **WHEN** the curator then clicks TRPM1 in the graph
- **THEN** what TRPM1 leads to is listed instead

### Requirement: The way between two boxes

For two selected boxes, the system SHALL show the shortest way from one to the other, in the direction in which there is
one, with each box, relation or link, and its models. "Show it in the graph" SHALL fade everything else. "Find the way
to..." in the details of one box SHALL offer all other boxes, and show the way to the chosen one in the graph.

#### Scenario: A way across models

- **WHEN** the curator selects GRM6 and chooses TRPM1 in "Find the way to..."
- **THEN** the panel says "GRM6 Hsap leads to TRPM1 Hsap in 2 steps, across 2 models."

#### Scenario: No way

- **WHEN** nothing connects the two boxes in either direction
- **THEN** the panel says that nothing leads from one to the other, or back, in the open models
