## ADDED Requirements

### Requirement: At most 47 chosen models

The system SHALL let the curator choose at most 47 of the models that are found, and say when that is reached. When the
chosen models don't fit next to the open ones, it SHALL say how many do, and offer only "Open only these".

#### Scenario: Limit reached

- **WHEN** a curator has chosen 47 models
- **THEN** no other one can be ticked until one is taken out

#### Scenario: Next to open models

- **WHEN** 45 models are open and the curator chooses 3 others
- **THEN** the popup says "Only 2 more fit next to the 45 open ones", and "Open 3 models" can't be clicked
