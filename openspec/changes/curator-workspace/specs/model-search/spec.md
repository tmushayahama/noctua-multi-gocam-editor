## MODIFIED Requirements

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

The system SHALL offer lists of contributors, groups, species and states, and a period in which models were changed, and
show every filter with a way to remove it. Several genes, terms, references and species MUST all be in a model. Of
several contributors, groups, states or titles one is enough, and the page SHALL say which it is with "and" or "or".
"My models" SHALL choose the curator who is logged in. More specific terms SHALL count, unless "Only this exact term,
not more specific ones" is on.

#### Scenario: Two curators

- **WHEN** a curator chooses two contributors
- **THEN** the models of either are listed, and "or" is shown between their names

#### Scenario: A gene and a species

- **WHEN** a curator has a term as filter and chooses a species
- **THEN** only models with both are listed

#### Scenario: My models

- **WHEN** a curator who is logged in chooses "My models"
- **THEN** the models that this curator contributed to are listed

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
