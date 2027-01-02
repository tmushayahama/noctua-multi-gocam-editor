# model-loading Specification

## Purpose
Let a curator choose which GO-CAM models are open together, load them from Noctua, and see which
ones could not be opened and why.

## Requirements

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

### Requirement: Open models are in the page address

The system SHALL keep the IDs of the open models in the `ids` parameter of the page address, and
SHALL open the models named there when the page loads. The address MUST NOT contain the curator's
login token.

#### Scenario: Shared link

- **WHEN** someone opens an address ending in `?ids=aaa,bbb`
- **THEN** the models aaa and bbb are opened

#### Scenario: Address follows the list

- **WHEN** the curator adds or removes a model
- **THEN** the address changes to match, and copying it shares the same set

#### Scenario: Logging in or out

- **WHEN** the curator logs in or out with models open
- **THEN** the page comes back with the same models open

#### Scenario: Model added right after logging in

- **WHEN** the curator returns from the login page and then adds a model
- **THEN** the address has the model IDs and no login token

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

### Requirement: Add or remove one model

The system SHALL let the curator remove a model from the list, and SHALL NOT read the other open
models again when one is added or removed. Removing a model from the list MUST NOT change the model
in Noctua.

#### Scenario: Remove

- **WHEN** the curator clicks the remove button on a row
- **THEN** that model leaves the list and the others stay as they are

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

### Requirement: Viewing without logging in

The system SHALL open models whether or not the curator is logged in.

#### Scenario: Logged out

- **WHEN** a logged-out person opens a link with model IDs
- **THEN** the models are opened

### Requirement: Models of several species

The system SHALL say above the list when the open models are of more than one species: "These models are
of 2 species:" with their names, and "Units of different species never join."

#### Scenario: Human and mouse

- **WHEN** a human and a mouse model are open
- **THEN** the notice names "Homo sapiens" and "Mus musculus", and both models stay open

#### Scenario: One species

- **WHEN** all open models are human
- **THEN** there is no notice

### Requirement: At most 47 open models

To protect the Noctua server, the system SHALL NOT open or read more than 47 models together, however they are opened. Of
more models it SHALL open as many as fit, in their order, and say how many were not opened.

#### Scenario: Too many pasted

- **WHEN** 45 models are open and the curator pastes the IDs of 3 others
- **THEN** 2 are opened, and the page says "At most 47 models can be open together. 1 model was not opened."

#### Scenario: Link with 60 models

- **WHEN** someone opens an address with the IDs of 60 models
- **THEN** the first 47 are read, and the list says that the last 13 are left out
