## MODIFIED Requirements

### Requirement: Filter what is found

The system SHALL offer the filters of the Noctua landing page, in its groups and order: any ontology term, obsolete GO
term, gene product, chemical, reference and organism; contributor and group; date last modified; model IDs, title and
state. Every filter SHALL be shown in its field and below the search field, with a way to remove it. "My models" SHALL
choose the curator who is logged in. More specific terms SHALL count, unless "Exact term" is on.

#### Scenario: A gene and a species

- **WHEN** a curator has a term as filter and chooses an organism
- **THEN** only models with both are listed

#### Scenario: My models

- **WHEN** a curator who is logged in chooses "My models"
- **THEN** the models that this curator contributed to are listed

#### Scenario: A gene in its own field

- **WHEN** a curator types "RHO" in "Gene product"
- **THEN** only genes and proteins are suggested, and Enter takes the first one

#### Scenario: Model IDs in their own field

- **WHEN** a curator pastes two model IDs in "Model IDs"
- **THEN** these two models are listed, with a preview, and none is opened yet

#### Scenario: Obsolete term

- **WHEN** a curator types in "Obsolete GO term"
- **THEN** only obsolete terms are suggested

### Requirement: Several of one kind

Of several contributors, groups, states or model IDs one SHALL be enough. Several genes, terms, chemicals, references and
organisms MUST all be in a model. The field SHALL say which it is. A title and a date SHALL replace the one before.

#### Scenario: Two curators

- **WHEN** a curator chooses two contributors
- **THEN** the models of either are listed, and the field says "any of these"

## ADDED Requirements

### Requirement: Date last modified

The system SHALL find models that were last changed on one day, or with "Date range" on, in a period. A period SHALL
include its first and its last day, and MAY have only one of them. Changing between the two SHALL remove the dates.

#### Scenario: One day as a period

- **WHEN** a curator chooses the same day as "Start date" and "End date"
- **THEN** the models changed on that day are listed
