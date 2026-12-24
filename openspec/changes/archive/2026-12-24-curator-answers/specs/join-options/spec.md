## MODIFIED Requirements

### Requirement: Joining molecules

The system SHALL offer "Join molecules", off by default. When it is on, molecules SHALL be drawn as one circle when
they are the same chemical at the same location, inside or outside the cell, and have the same arrows to the same
boxes. Molecules with no location MUST stay separate.

#### Scenario: Same molecule in the cytosol

- **WHEN** the option is on and two models each have cytosolic cGMP as input of the same shared box
- **THEN** one cGMP circle is drawn, marked "2 models"

#### Scenario: Synaptic cleft

- **WHEN** the option is on and two models each have glutamate in the synaptic cleft activating the same shared box
- **THEN** one glutamate circle is drawn
