## MODIFIED Requirements

### Requirement: Colors

The system SHALL offer ways to color boxes under "Color boxes by" in the key. In "Cell drawing": "Default"; "Shared",
where shared and single boxes have two different colors; and "Model", where a box has the color of its model, or a part
for each of its models. In the other viewers: "Shared", which is the default there, and "Model". The list of models SHALL
always show each model's color and number.

#### Scenario: Color by model

- **WHEN** the curator chooses "Model" and a box is shared by two models
- **THEN** the box has two parts, in the colors shown next to those models
