# Spec Delta

## MODIFIED Requirements

### Requirement: Export a picture

The system SHALL save the whole graph as a picture with "Export", with the full text of the boxes whatever
the zoom: as PNG, at most 8,000 pixels wide or high, or as SVG.

#### Scenario: Export while zoomed in

- **WHEN** the curator has zoomed in on one box and exports a PNG or SVG
- **THEN** the file contains the whole graph

## ADDED Requirements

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
