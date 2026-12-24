## MODIFIED Requirements

### Requirement: Molecules are separate

The system SHALL draw each molecule of each model as its own circle, unless "Join molecules" is on, showing its name and, when the model gives one, its location.

#### Scenario: Same molecule in two models

- **WHEN** the option is off and two models each have cGMP as an input of the same shared unit
- **THEN** two cGMP circles are drawn
