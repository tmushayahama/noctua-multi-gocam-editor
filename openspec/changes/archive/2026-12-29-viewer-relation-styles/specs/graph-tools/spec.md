## MODIFIED Requirements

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
