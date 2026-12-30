## MODIFIED Requirements

### Requirement: Drawing chemical links

The system SHALL draw one node per chemical and place, with a dotted line from each circle that is made
and to each circle that is used. The node SHALL say where the chemical is, as far as the models do: the location, or how
many there are, and the cell type. When models of different species make the chemical, each species SHALL have a node
of its own. Its look MUST differ from units, molecules and relations. When the molecules are drawn as one circle
already, there SHALL be no node.

#### Scenario: Many models

- **WHEN** "Same location" is on, and calcium in the cytosol of cone cells is made in 8 models and used in 3 others
- **THEN** there is one node with 11 lines
