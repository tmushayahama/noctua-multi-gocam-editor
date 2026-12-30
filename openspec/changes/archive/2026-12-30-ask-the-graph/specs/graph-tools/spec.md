## ADDED Requirements

### Requirement: How the models connect

While nothing is selected, the system SHALL show for every two open models how many boxes they share, in a grid, stronger
gold for more. Two models with only chemical or protein links SHALL have a dotted cell with the number of links. With more
than 12 models it SHALL list the 10 pairs that share the most instead. Clicking a pair SHALL select what they share and
their links, and bring it into view.

#### Scenario: Two models that share four boxes

- **WHEN** the curator clicks the cell of the second and the third model, which says 4
- **THEN** the four boxes are selected and in view
