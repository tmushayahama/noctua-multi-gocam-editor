# model-search Specification

## Purpose

Let a curator find models in all of Noctua by what is in them or who made them, and open several together.

## Requirements

### Requirement: Search all of Noctua

The system SHALL offer "Find models" in the top bar. For what is typed it SHALL suggest models with those words in the
title, and genes, terms and chemicals of that name, each with its ID. Genes of the most studied organisms SHALL come
first. Nothing SHALL be requested from Noctua until there is a filter.

#### Scenario: A gene

- **WHEN** a curator types "RHO" and chooses "RHO Hsap"
- **THEN** the models with that gene product are listed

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

The system SHALL show each gene, term, chemical, title and reference as a filter that can be removed, and offer lists of
species, states, groups and contributors. Models MUST match all filters. A new title, species, state, group or
contributor SHALL replace the one before. More specific terms SHALL count, unless "Only this exact term, not more
specific ones" is on.

#### Scenario: A gene and a species

- **WHEN** a curator has a term as filter and chooses a species
- **THEN** only models with both are listed

### Requirement: Open what is found

The system SHALL list the latest 25 models with their title, state, date and groups, say how many there are in all, and
offer to show more. Models that are open already SHALL be marked. The chosen models SHALL be added to the open ones.
The filters SHALL be kept until the page is reloaded.

#### Scenario: Two models

- **WHEN** a curator chooses two models and "Open 2 models"
- **THEN** they are added to the graph and to the page address

#### Scenario: Noctua does not answer

- **WHEN** the search fails
- **THEN** the panel says "Couldn't search Noctua."
