# Spec Delta

## MODIFIED Requirements

### Requirement: Choose what has to match

The system SHALL let the curator choose, under "Units join when they have the same enabler and:", one
of "Function", "Process" and "Function and process". "Function" SHALL be the default. The other join
options SHALL apply on top of the choice.

#### Scenario: Join on function

- **WHEN** two models have a unit with the same enabler and function and different processes, and the
  curator has chosen nothing
- **THEN** one box is drawn for both, and it lists both processes

#### Scenario: Shared link

- **WHEN** the curator chooses "Process" and sends the page address to someone else
- **THEN** that person sees the graph joined on process
