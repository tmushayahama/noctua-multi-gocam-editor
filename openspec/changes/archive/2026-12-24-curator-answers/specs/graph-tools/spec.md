## MODIFIED Requirements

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
chemical or protein link SHALL stay, unless that kind of link is turned off.

#### Scenario: One model without a link

- **WHEN** four models are open, one of them is not connected, and the curator turns it on
- **THEN** three models are drawn

#### Scenario: Stricter rule

- **WHEN** it is on, chemical and protein links are off, and a join option leaves nothing shared
- **THEN** no model is drawn, and the list says why

### Requirement: Export the joined graph

The system SHALL save the graph as JSON: the join rule, the models, the boxes with their units and terms, the
relations, and the chemical and protein links, each with the models it comes from. The file SHALL say that it is for
reading only and is not a GO-CAM model. It MUST NOT contain the login of the curator.

#### Scenario: Hidden model

- **WHEN** one of three models is hidden and the curator exports the joined graph
- **THEN** the file has two models
