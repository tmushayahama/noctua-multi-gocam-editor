## MODIFIED Requirements

### Requirement: Models that can't be opened

The system SHALL keep a model that could not be opened in the list, showing its ID, the reason and **Try again**, and
SHALL open the others normally. The reason SHALL be:

- "There is no model with this ID." when Noctua does not know the ID
- "Couldn't reach Noctua." when there is no answer
- "Noctua returned an error: " followed by its message in any other case

#### Scenario: One bad ID

- **WHEN** the curator opens three models and one ID does not exist
- **THEN** two models are listed with their titles, and the third shows its ID and "There is no model
  with this ID."

#### Scenario: Try again

- **WHEN** a model did not open because Noctua gave no answer, and the curator clicks **Try again** when it is back
- **THEN** the model is listed with its title and drawn with the others
