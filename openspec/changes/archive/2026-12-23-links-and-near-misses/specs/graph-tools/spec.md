# Spec Delta

## MODIFIED Requirements

### Requirement: Shared boxes only

The system SHALL offer "Shared only" under "Show", off by default, which leaves out everything that comes
from a single model and the arrows to it.

#### Scenario: Turn on

- **WHEN** the curator turns on "Shared only"
- **THEN** only boxes and joined molecules of two or more models are drawn, with the arrows between
  them

## ADDED Requirements

### Requirement: Turn links and near-misses off

The system SHALL offer "Chemical links" and "Near-misses" under "Show", both on by default.

#### Scenario: No chemical links

- **WHEN** the curator turns off "Chemical links"
- **THEN** their nodes and lines are gone, and nothing else is

### Requirement: Hide unconnected models

The system SHALL offer "Hide unconnected models", off by default. When it is on, models without a shared box
SHALL be left out of the graph, and the list SHALL say "Hidden, not connected" for them. A model with a
chemical link SHALL stay, unless chemical links are turned off.

#### Scenario: One model without a link

- **WHEN** four models are open, one of them is not connected, and the curator turns it on
- **THEN** three models are drawn

#### Scenario: Stricter rule

- **WHEN** it is on, chemical links are off, and a join option leaves nothing shared
- **THEN** no model is drawn, and the list says why

## REMOVED Requirements

### Requirement: Hide models that share nothing

**Reason**: A chemical link connects models too.
**Migration**: "Hide unconnected models".
