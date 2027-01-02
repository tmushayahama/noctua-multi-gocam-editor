## MODIFIED Requirements

### Requirement: Network

In "Network" the system SHALL show the models as circles, with a line between two models that share units or have links,
wider the more there are and labelled with their number. Clicking a line SHALL select what it stands for. Clicking a
circle SHALL show the preview of that model. "Units" SHALL show every unit and molecule as a circle instead, gold when
models share it. The same graph SHALL look the same every time.

#### Scenario: What two models share

- **WHEN** a curator clicks the line between two models that share two units
- **THEN** both units are selected and listed in the details

#### Scenario: A model on its own

- **WHEN** a model shares nothing with the others
- **THEN** its circle has no line

#### Scenario: A relation between units

- **WHEN** the curator chooses "Units" and clicks a line
- **THEN** that line looks selected, and no other does
