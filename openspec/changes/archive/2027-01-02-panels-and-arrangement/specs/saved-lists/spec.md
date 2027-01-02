## MODIFIED Requirements

### Requirement: Save a list of models

The system SHALL save the open models, or the models ticked in the popup, as a list with a name. A list of open models
SHALL also keep the join options, layout and viewer, and opens the way it was last arranged in that browser. Lists SHALL be
kept in the browser, and the page SHALL say so. A name that exists SHALL be replaced only after the curator confirms it.

#### Scenario: Save and open again

- **WHEN** a curator saves three open models as "Vision", closes the page and opens "Vision" later
- **THEN** the three models are shown with the join options and layout of then

#### Scenario: Arranged by hand

- **WHEN** a curator saves three open models, moves a box, and opens the list later
- **THEN** the box is where they put it
