## MODIFIED Requirements

### Requirement: Add a relation

The system SHALL offer **Add relation** when two boxes are selected, and SHALL let the curator swap
their direction. A relation SHALL need at least one evidence with a code and a reference. One that is there already MUST
NOT be added again.

#### Scenario: Two units of one model

- **WHEN** the curator selects two units of the same model, chooses "Regulation", "Positive" and
  "Direct", gives evidence and saves
- **THEN** the arrow "directly positively regulates" is drawn between them

#### Scenario: There already

- **WHEN** the curator chooses a relation that the two units have
- **THEN** nothing is saved and the dialog says "These two have this relation already."

#### Scenario: The model closes

- **WHEN** the dialog is open and the curator goes back to a list without that model
- **THEN** the dialog closes and the page shows that list
