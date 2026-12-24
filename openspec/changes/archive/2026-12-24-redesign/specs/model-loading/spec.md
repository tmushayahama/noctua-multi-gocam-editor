## MODIFIED Requirements

### Requirement: Open models by ID

The system SHALL open every model whose ID is entered in the "Model IDs" box when the curator clicks
**Open** or presses Enter. IDs MUST be accepted separated by spaces, commas or new lines, with or without the
`gomodel:` prefix. The box SHALL be emptied after the models are added.

#### Scenario: Mixed list

- **WHEN** the curator enters `gomodel:aaa, bbb` and `ccc` on the next line, and clicks **Open**
- **THEN** the models aaa, bbb and ccc are opened

#### Scenario: Repeated ID

- **WHEN** the curator enters an ID twice, or the ID of a model that is already open
- **THEN** that model is listed once and is not loaded again

#### Scenario: Nothing entered

- **WHEN** the box has no ID in it
- **THEN** **Open** is disabled

### Requirement: List of open models

The system SHALL list the open models under the heading "Open models" with their number, in the order they
were added. Each SHALL show its title, its state and its species, and "Loading..." while it is being read.
A model with no title SHALL show its ID instead, and so SHALL a species when Noctua gives no name. A title that
is too long for its row SHALL be shown whole when the pointer is on it.

#### Scenario: Model loaded

- **WHEN** a model has been read
- **THEN** its row shows the title, the state, for example "production", and the species, for example "Homo
  sapiens"

#### Scenario: Nothing open

- **WHEN** no model is open
- **THEN** the page says "See where your models meet" and how to open some
