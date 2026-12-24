# Spec Delta

## MODIFIED Requirements

### Requirement: Joining molecules

The system SHALL offer "Join molecules inside the cell", off by default. When it is on, molecules SHALL be
drawn as one circle when they are the same chemical at the same location and have the same arrows to the
same boxes. Molecules outside the cell, or with no location, MUST stay separate.

#### Scenario: Same molecule in the cytosol

- **WHEN** the option is on and two models each have cytosolic cGMP as input of the same shared box
- **THEN** one cGMP circle is drawn, marked "2 models"

#### Scenario: Synaptic cleft

- **WHEN** the option is on and two models each have glutamate in the synaptic cleft
- **THEN** two glutamate circles are drawn
