## ADDED Requirements

### Requirement: At most 47 open models

To protect the Noctua server, the system SHALL NOT open or read more than 47 models together, however they are opened. Of
more models it SHALL open as many as fit, in their order, and say how many were not opened.

#### Scenario: Too many pasted

- **WHEN** 45 models are open and the curator pastes the IDs of 3 others
- **THEN** 2 are opened, and the page says "At most 47 models can be open together. 1 model was not opened."

#### Scenario: Link with 60 models

- **WHEN** someone opens an address with the IDs of 60 models
- **THEN** the first 47 are read, and the list says that the last 13 are left out
