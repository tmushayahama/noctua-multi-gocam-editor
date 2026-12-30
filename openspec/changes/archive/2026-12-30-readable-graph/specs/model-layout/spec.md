## MODIFIED Requirements

### Requirement: Opening on a model

The system SHALL open the "Models" layout on the whole graph when its names can be read at that size. If they can't, it
SHALL open on the model that shares the most boxes, at a size that can be read.

#### Scenario: Few models

- **WHEN** the curator opens five models of about eight boxes each
- **THEN** all five are in view, between the panels, and the gene names can be read

#### Scenario: Many models

- **WHEN** 41 models are open and the curator chooses "Models"
- **THEN** one model is in view, and its title and terms can be read
