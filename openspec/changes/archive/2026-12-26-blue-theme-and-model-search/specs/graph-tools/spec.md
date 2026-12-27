## MODIFIED Requirements

### Requirement: Search

The system SHALL list every box and molecule with a name, term or ID that contains the text typed in
"Find in graph", ignoring case. Clicking a result SHALL select it and bring it into view. When
nothing matches the list SHALL say "Nothing found."

#### Scenario: Search a gene

- **WHEN** the curator types "gnb5"
- **THEN** every box with GNB5 as enabler, component or other term is listed
