# model-search Specification

## Purpose

Let a curator find models in all of Noctua by what is in them or who made them, and open several together.

## Requirements

### Requirement: Search all of Noctua

The system SHALL offer "Find models" in the top bar. For what is typed it SHALL suggest models with those words in the
title, curators and groups with that in their name, and genes, terms and chemicals of that name, each with its ID. Genes
of the most studied organisms SHALL come first. Without filters it SHALL list the latest models.

#### Scenario: A gene

- **WHEN** a curator types "RHO" and chooses "RHO Hsap"
- **THEN** the models with that gene product are listed

#### Scenario: A curator

- **WHEN** a curator types part of the name of another curator and chooses that name
- **THEN** the models that person contributed to are listed

#### Scenario: A title

- **WHEN** a curator types "opsin signaling" and presses Enter
- **THEN** the models with these words in the title are listed

#### Scenario: A reference

- **WHEN** a curator types "21873635" and presses Enter
- **THEN** the models with evidence from PMID:21873635 are listed

#### Scenario: Model IDs

- **WHEN** a curator pastes the IDs of two models and presses Enter
- **THEN** both are opened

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

### Requirement: Open what is found

The system SHALL list the latest 25 models with their title, state, date, contributors and groups, say how many there
are in all, and offer to show more. Models that are open already SHALL be marked. The chosen models SHALL be added to
the open ones. The filters SHALL be kept until the page is reloaded.

#### Scenario: Two models

- **WHEN** a curator chooses two models and "Open 2 models"
- **THEN** they are added to the graph and to the page address

#### Scenario: Noctua does not answer

- **WHEN** the search fails
- **THEN** the popup says "Couldn't search Noctua."

### Requirement: Several of one kind

Of several contributors, groups, states or model IDs one SHALL be enough. Several genes, terms, chemicals, references and
organisms MUST all be in a model. The field SHALL say which it is. A title and a date SHALL replace the one before.

#### Scenario: Two curators

- **WHEN** a curator chooses two contributors
- **THEN** the models of either are listed, and the field says "any of these"

### Requirement: Date last modified

The system SHALL find models that were last changed on one day, or with "Date range" on, in a period. A period SHALL
include its first and its last day, and MAY have only one of them. Changing between the two SHALL remove the dates.

#### Scenario: One day as a period

- **WHEN** a curator chooses the same day as "Start date" and "End date"
- **THEN** the models changed on that day are listed

### Requirement: At most 47 chosen models

The system SHALL let the curator choose at most 47 of the models that are found, and say when that is reached. When the
chosen models don't fit next to the open ones, it SHALL say how many do, and offer only "Open only these".

#### Scenario: Limit reached

- **WHEN** a curator has chosen 47 models
- **THEN** no other one can be ticked until one is taken out

#### Scenario: Next to open models

- **WHEN** 45 models are open and the curator chooses 3 others
- **THEN** the popup says "Only 2 more fit next to the 45 open ones", and "Open 3 models" can't be clicked
